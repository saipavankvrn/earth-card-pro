import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ClipboardList, ArrowLeft, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/soil/PageHeader";
import { toast } from "sonner";
import { labApi, type ApiSample } from "@/lib/api";

const resultsSearchSchema = z.object({
  sampleId: z.string().optional(),
});

export const Route = createFileRoute("/lab/results")({
  validateSearch: (search) => resultsSearchSchema.parse(search),
  component: LabResults,
});

const resultFormSchema = z.object({
  sample_id: z.number({ invalid_type_error: "Sample ID is required." }),
  n: z.number({ invalid_type_error: "Nitrogen must be a valid number." }).min(0).max(1000),
  p: z.number({ invalid_type_error: "Phosphorus must be a valid number." }).min(0).max(500),
  k: z.number({ invalid_type_error: "Potassium must be a valid number." }).min(0).max(1000),
  ph: z.number({ invalid_type_error: "pH must be a valid number." }).min(0).max(14),
  moisture: z.number({ invalid_type_error: "Moisture must be a valid number." }).min(0).max(100),
  oc: z.number({ invalid_type_error: "Organic Carbon must be a valid number." }).min(0).max(10),
});

type ResultFormValues = z.infer<typeof resultFormSchema>;

function LabResults() {
  const { sampleId } = Route.useSearch();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [samples, setSamples] = useState<ApiSample[]>([]);
  const [loadingSamples, setLoadingSamples] = useState(true);

  useEffect(() => {
    labApi
      .samples()
      .then((s) => setSamples(s.filter((x) => x.status !== "completed")))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoadingSamples(false));
  }, []);

  const matchedSample = sampleId
    ? samples.find((s) => String(s.id) === sampleId)
    : undefined;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ResultFormValues>({
    resolver: zodResolver(resultFormSchema),
    defaultValues: {
      sample_id: matchedSample?.id,
    },
  });

  const selectedId = watch("sample_id");
  const selectedSample = samples.find((s) => s.id === Number(selectedId));

  const onSubmit = async (data: ResultFormValues) => {
    setIsSubmitting(true);
    try {
      await labApi.submitResults({
        sample_id: data.sample_id,
        nitrogen: data.n,
        phosphorus: data.p,
        potassium: data.k,
        ph: data.ph,
        organic_carbon: data.oc,
        moisture: data.moisture,
      });
      toast.success(`Soil report published successfully for sample #${data.sample_id}!`);
      navigate({ to: "/lab/dashboard" });
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to submit results.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild className="h-8 w-8 text-muted-foreground hover:text-foreground">
          <Link to="/lab/dashboard">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <span className="text-sm font-medium text-muted-foreground">Back to Dashboard</span>
      </div>

      <PageHeader
        title="Enter Soil Analysis Results"
        description="Fill chemical parameters and publish the finalized Soil Health Card."
      />

      <Card className="max-w-3xl border border-border shadow-xs">
        <CardHeader className="border-b border-border/40 pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <ClipboardList className="size-4.5 text-primary" />
            Chemical Parameters Form
          </CardTitle>
          <CardDescription>
            Enter lab measurements. Values for N, P, K should be in kg/ha. Ensure numbers
            correspond to standardized reference scales.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-6 pt-6">
            {/* Sample selector */}
            <div className="border-b border-border/40 pb-5">
              <Label htmlFor="sample_id">Select Sample</Label>
              {loadingSamples ? (
                <div className="flex items-center gap-2 mt-2">
                  <Loader2 className="size-4 animate-spin" />
                  <span className="text-sm text-muted-foreground">Loading samples...</span>
                </div>
              ) : (
                <select
                  id="sample_id"
                  className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  {...register("sample_id", { valueAsNumber: true })}
                  defaultValue={matchedSample?.id ?? ""}
                >
                  <option value="">Select a pending sample...</option>
                  {samples.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.sample_code} — {s.farmer_name} ({s.field_name})
                    </option>
                  ))}
                </select>
              )}
              {errors.sample_id && (
                <p className="text-xs font-semibold text-destructive mt-1">{errors.sample_id.message}</p>
              )}
              {selectedSample && (
                <p className="text-xs text-muted-foreground mt-1.5">
                  Selected: <strong>{selectedSample.sample_code}</strong> — Farmer:{" "}
                  {selectedSample.farmer_name} · Field: {selectedSample.field_name}
                </p>
              )}
            </div>

            {/* Nutrients NPK */}
            <div>
              <h3 className="font-bold text-sm text-primary mb-3.5">
                Primary Macronutrients (NPK) — kg/ha
              </h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="n">
                    Nitrogen (N){" "}
                    <span className="text-xs text-muted-foreground font-normal">(kg/ha)</span>
                  </Label>
                  <Input
                    id="n"
                    type="number"
                    placeholder="e.g. 300"
                    {...register("n", { valueAsNumber: true })}
                    className={errors.n ? "border-destructive" : ""}
                  />
                  {errors.n && (
                    <p className="text-xs font-semibold text-destructive">{errors.n.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p">
                    Phosphorus (P){" "}
                    <span className="text-xs text-muted-foreground font-normal">(kg/ha)</span>
                  </Label>
                  <Input
                    id="p"
                    type="number"
                    placeholder="e.g. 25"
                    {...register("p", { valueAsNumber: true })}
                    className={errors.p ? "border-destructive" : ""}
                  />
                  {errors.p && (
                    <p className="text-xs font-semibold text-destructive">{errors.p.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="k">
                    Potassium (K){" "}
                    <span className="text-xs text-muted-foreground font-normal">(kg/ha)</span>
                  </Label>
                  <Input
                    id="k"
                    type="number"
                    placeholder="e.g. 200"
                    {...register("k", { valueAsNumber: true })}
                    className={errors.k ? "border-destructive" : ""}
                  />
                  {errors.k && (
                    <p className="text-xs font-semibold text-destructive">{errors.k.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Physical & Soil Qualities */}
            <div className="border-t border-border/40 pt-5">
              <h3 className="font-bold text-sm text-primary mb-3.5">Physical & Soil Qualities</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ph">
                    pH level{" "}
                    <span className="text-xs text-muted-foreground font-normal">(0.0 – 14.0)</span>
                  </Label>
                  <Input
                    id="ph"
                    type="number"
                    step="0.1"
                    placeholder="e.g. 6.5"
                    {...register("ph", { valueAsNumber: true })}
                    className={errors.ph ? "border-destructive" : ""}
                  />
                  {errors.ph && (
                    <p className="text-xs font-semibold text-destructive">{errors.ph.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="moisture">
                    Moisture content{" "}
                    <span className="text-xs text-muted-foreground font-normal">(%)</span>
                  </Label>
                  <Input
                    id="moisture"
                    type="number"
                    placeholder="e.g. 35"
                    {...register("moisture", { valueAsNumber: true })}
                    className={errors.moisture ? "border-destructive" : ""}
                  />
                  {errors.moisture && (
                    <p className="text-xs font-semibold text-destructive">{errors.moisture.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="oc">
                    Organic Carbon{" "}
                    <span className="text-xs text-muted-foreground font-normal">(%)</span>
                  </Label>
                  <Input
                    id="oc"
                    type="number"
                    step="0.01"
                    placeholder="e.g. 0.55"
                    {...register("oc", { valueAsNumber: true })}
                    className={errors.oc ? "border-destructive" : ""}
                  />
                  {errors.oc && (
                    <p className="text-xs font-semibold text-destructive">{errors.oc.message}</p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end gap-2.5 border-t border-border/40 bg-accent/5 py-4">
            <Button type="submit" disabled={isSubmitting} className="gap-1.5">
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
              Publish Report
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
