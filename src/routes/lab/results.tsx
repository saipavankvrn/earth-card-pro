import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ClipboardList, ArrowLeft, Loader2, Save, Send } from "lucide-react";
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
import { labSamples } from "@/lib/mock-data";
import { useState, useEffect } from "react";

const resultsSearchSchema = z.object({
  sampleId: z.string().optional(),
});

export const Route = createFileRoute("/lab/results")({
  validateSearch: (search) => resultsSearchSchema.parse(search),
  component: LabResults,
});

const resultFormSchema = z.object({
  sampleId: z.string().min(3, { message: "Sample ID is required." }),
  farmer: z.string().min(2, { message: "Farmer name is required." }),
  field: z.string().min(2, { message: "Field description is required." }),
  n: z
    .number({ invalid_type_error: "Nitrogen must be a valid number." })
    .min(0)
    .max(500, "Value too high (max 500)"),
  p: z
    .number({ invalid_type_error: "Phosphorus must be a valid number." })
    .min(0)
    .max(200, "Value too high (max 200)"),
  k: z
    .number({ invalid_type_error: "Potassium must be a valid number." })
    .min(0)
    .max(600, "Value too high (max 600)"),
  ph: z
    .number({ invalid_type_error: "pH must be a valid number." })
    .min(0, "Min pH is 0")
    .max(14, "Max pH is 14"),
  moisture: z
    .number({ invalid_type_error: "Moisture must be a valid number." })
    .min(0)
    .max(100, "Max percentage is 100"),
  oc: z
    .number({ invalid_type_error: "Organic Carbon must be a valid number." })
    .min(0)
    .max(10, "Max percentage is 10"),
});

type ResultFormValues = z.infer<typeof resultFormSchema>;

function LabResults() {
  const { sampleId } = Route.useSearch();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDrafting, setIsDrafting] = useState(false);

  // Attempt to prefill if matching sampleId is found in global list
  const matchedSample = labSamples.find((s) => s.sampleId === sampleId);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ResultFormValues>({
    resolver: zodResolver(resultFormSchema),
    defaultValues: {
      sampleId: sampleId || "",
      farmer: matchedSample?.farmer || "",
      field: matchedSample?.field || "",
      n: undefined,
      p: undefined,
      k: undefined,
      ph: undefined,
      moisture: undefined,
      oc: undefined,
    },
  });

  // Watch for external sampleId changes (e.g. from links) and reset form values
  useEffect(() => {
    if (sampleId) {
      const match = labSamples.find((s) => s.sampleId === sampleId);
      setValue("sampleId", sampleId);
      setValue("farmer", match?.farmer || "");
      setValue("field", match?.field || "");
    }
  }, [sampleId, setValue]);

  const handleSaveDraft = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDrafting(true);
    setTimeout(() => {
      setIsDrafting(false);
      toast.success("Draft report saved locally in work file.");
    }, 800);
  };

  const onSubmit = (data: ResultFormValues) => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success(`Soil report published successfully for sample ${data.sampleId}!`);

      // Update local state if needed (simulation)
      const target = labSamples.find((s) => s.sampleId === data.sampleId);
      if (target) {
        target.status = "Completed";
      }

      navigate({ to: "/lab/dashboard" });
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          asChild
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
        >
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
            Enter lab measurements. Ensure numbers correspond to standardized reference scales.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-6 pt-6">
            {/* Header info */}
            <div className="grid gap-4 sm:grid-cols-3 border-b border-border/40 pb-5">
              <div className="space-y-1.5">
                <Label htmlFor="sampleId">Sample ID</Label>
                <Input
                  id="sampleId"
                  placeholder="SS-2026-0000"
                  {...register("sampleId")}
                  className={
                    errors.sampleId ? "border-destructive focus-visible:ring-destructive" : ""
                  }
                />
                {errors.sampleId && (
                  <p className="text-xs font-semibold text-destructive">
                    {errors.sampleId.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="farmer">Farmer Name</Label>
                <Input
                  id="farmer"
                  placeholder="Ravi Kumar"
                  {...register("farmer")}
                  className={
                    errors.farmer ? "border-destructive focus-visible:ring-destructive" : ""
                  }
                />
                {errors.farmer && (
                  <p className="text-xs font-semibold text-destructive">{errors.farmer.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="field">Field Plot</Label>
                <Input
                  id="field"
                  placeholder="Field A"
                  {...register("field")}
                  className={
                    errors.field ? "border-destructive focus-visible:ring-destructive" : ""
                  }
                />
                {errors.field && (
                  <p className="text-xs font-semibold text-destructive">{errors.field.message}</p>
                )}
              </div>
            </div>

            {/* Nutrients NPK */}
            <div>
              <h3 className="font-bold text-sm text-primary mb-3.5">
                Primary Macronutrients (NPK)
              </h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="n">
                    Nitrogen (N){" "}
                    <span className="text-xs text-muted-foreground font-normal">(kg/acre)</span>
                  </Label>
                  <Input
                    id="n"
                    type="number"
                    placeholder="e.g. 45"
                    {...register("n", { valueAsNumber: true })}
                    className={errors.n ? "border-destructive focus-visible:ring-destructive" : ""}
                  />
                  {errors.n && (
                    <p className="text-xs font-semibold text-destructive">{errors.n.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="p">
                    Phosphorus (P){" "}
                    <span className="text-xs text-muted-foreground font-normal">(kg/acre)</span>
                  </Label>
                  <Input
                    id="p"
                    type="number"
                    placeholder="e.g. 25"
                    {...register("p", { valueAsNumber: true })}
                    className={errors.p ? "border-destructive focus-visible:ring-destructive" : ""}
                  />
                  {errors.p && (
                    <p className="text-xs font-semibold text-destructive">{errors.p.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="k">
                    Potassium (K){" "}
                    <span className="text-xs text-muted-foreground font-normal">(kg/acre)</span>
                  </Label>
                  <Input
                    id="k"
                    type="number"
                    placeholder="e.g. 100"
                    {...register("k", { valueAsNumber: true })}
                    className={errors.k ? "border-destructive focus-visible:ring-destructive" : ""}
                  />
                  {errors.k && (
                    <p className="text-xs font-semibold text-destructive">{errors.k.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Secondary parameters */}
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
                    className={errors.ph ? "border-destructive focus-visible:ring-destructive" : ""}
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
                    className={
                      errors.moisture ? "border-destructive focus-visible:ring-destructive" : ""
                    }
                  />
                  {errors.moisture && (
                    <p className="text-xs font-semibold text-destructive">
                      {errors.moisture.message}
                    </p>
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
                    placeholder="e.g. 0.50"
                    {...register("oc", { valueAsNumber: true })}
                    className={errors.oc ? "border-destructive focus-visible:ring-destructive" : ""}
                  />
                  {errors.oc && (
                    <p className="text-xs font-semibold text-destructive">{errors.oc.message}</p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end gap-2.5 border-t border-border/40 bg-accent/5 py-4">
            <Button
              variant="ghost"
              type="button"
              onClick={handleSaveDraft}
              disabled={isSubmitting || isDrafting}
            >
              {isDrafting ? (
                <Loader2 className="mr-1.5 size-4 animate-spin" />
              ) : (
                <Save className="mr-1.5 size-4" />
              )}
              Save Draft
            </Button>
            <Button type="submit" disabled={isSubmitting || isDrafting} className="gap-1.5">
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
