import { createFileRoute, Link } from "@tanstack/react-router";
import * as z from "zod";
import { useEffect, useState } from "react";
import {
  Printer,
  Download,
  FlaskConical,
  User,
  Sprout,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/soil/PageHeader";
import { ScoreGauge } from "@/components/soil/ScoreGauge";
import { StatusBadge } from "@/components/soil/StatusBadge";
import { toast } from "sonner";
import { farmerApi, type ApiReport } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const reportsSearchSchema = z.object({
  reportId: z.string().optional(),
});

export const Route = createFileRoute("/farmer/reports")({
  validateSearch: (search) => reportsSearchSchema.parse(search),
  component: FarmerReports,
});

const DISCLAIMER =
  "This Soil Health Card is an official digital record. Recommendations are generated based on chemical analysis. Actual fertilizer requirement may vary. Consult your agricultural extension officer before applying.";

function statusForValue(param: string, value: number): string {
  if (param === "pH") return value >= 6.0 && value <= 7.5 ? "NORMAL" : value < 6 ? "LOW" : "HIGH";
  if (param === "Moisture") return value >= 20 && value <= 40 ? "NORMAL" : value < 20 ? "LOW" : "HIGH";
  if (param === "Organic Carbon") return value >= 0.5 && value <= 0.75 ? "GOOD" : value < 0.5 ? "LOW" : "HIGH";
  // N, P, K — general scale
  return value > 0 ? "MEDIUM" : "LOW";
}

function FarmerReports() {
  const { reportId } = Route.useSearch();
  const { user } = useAuth();
  const [reports, setReports] = useState<ApiReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    farmerApi
      .reports()
      .then(setReports)
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Soil Health Card" description="No completed soil reports found." />
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">
            You do not have any completed soil health reports yet.
          </p>
          <Button asChild className="mt-4">
            <Link to="/farmer/tests">Go to Tests Queue</Link>
          </Button>
        </Card>
      </div>
    );
  }

  const activeReport =
    reports.find((r) => String(r.id) === reportId) ?? reports[0];

  const parameters = [
    { label: "Nitrogen (N)", value: activeReport.nitrogen, unit: "kg/ha", range: "250 – 500" },
    { label: "Phosphorus (P)", value: activeReport.phosphorus, unit: "kg/ha", range: "15 – 35" },
    { label: "Potassium (K)", value: activeReport.potassium, unit: "kg/ha", range: "120 – 280" },
    { label: "pH", value: activeReport.ph, unit: "", range: "6.0 – 7.5" },
    { label: "Moisture", value: activeReport.moisture, unit: "%", range: "20 – 40" },
    { label: "Organic Carbon", value: activeReport.organic_carbon, unit: "%", range: "0.50 – 0.75" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Soil Health Card"
        description="Official Digital Soil Health Report certificate issued under agricultural guidelines."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => window.print()} className="flex items-center gap-1">
              <Printer className="size-4" /> Print Certificate
            </Button>
            <Button onClick={() => toast.success(`Downloading PDF for ${activeReport.report_number}...`)} className="flex items-center gap-1">
              <Download className="size-4" /> Download PDF
            </Button>
          </div>
        }
      />

      {/* Report selector */}
      {reports.length > 1 && (
        <div className="flex items-center gap-2 bg-card border border-border p-3 rounded-xl shadow-xs flex-wrap">
          <span className="text-sm font-semibold shrink-0">Select Report:</span>
          {reports.map((r) => (
            <Button
              key={r.id}
              variant={r.id === activeReport.id ? "default" : "outline"}
              size="sm"
              asChild
            >
              <Link to="/farmer/reports" search={{ reportId: String(r.id) }}>
                {r.fieldName ?? r.report_number} ({r.date ?? r.tested_at?.split("T")[0]})
              </Link>
            </Button>
          ))}
        </div>
      )}

      {/* Certificate card */}
      <Card className="border-2 border-primary/20 shadow-md print:border-0 print:shadow-none">
        <div className="bg-primary/5 border-b border-primary/10 p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sprout className="size-6.5" />
            </span>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                SOIL HEALTH CARD
              </h2>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mt-0.5">
                Department of Agriculture Insights Portal
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground font-medium">Report Number</p>
            <p className="text-lg font-bold text-primary">{activeReport.report_number}</p>
          </div>
        </div>

        <CardContent className="p-6 sm:p-8 space-y-6">
          <div className="grid gap-6 md:grid-cols-2 text-sm border-b border-border/60 pb-6">
            {/* Farmer Info */}
            <div className="space-y-3">
              <h3 className="font-bold text-base border-b border-border/40 pb-1.5 text-primary/95 flex items-center gap-1.5">
                <User className="size-4 text-primary" /> Farmer Information
              </h3>
              <div className="grid grid-cols-2 gap-y-2">
                <span className="text-muted-foreground">Name:</span>
                <span className="font-semibold">{activeReport.farmerName ?? user?.full_name ?? "—"}</span>
                <span className="text-muted-foreground">Field:</span>
                <span>{activeReport.fieldName ?? "—"}</span>
              </div>
            </div>

            {/* Lab/Test Info */}
            <div className="space-y-3">
              <h3 className="font-bold text-base border-b border-border/40 pb-1.5 text-primary/95 flex items-center gap-1.5">
                <FlaskConical className="size-4 text-primary" /> Sample & Analysis Details
              </h3>
              <div className="grid grid-cols-2 gap-y-2">
                <span className="text-muted-foreground">Laboratory:</span>
                <span>{activeReport.laboratory ?? "—"}</span>
                <span className="text-muted-foreground">Analysis Date:</span>
                <span>{activeReport.date ?? activeReport.tested_at?.split("T")[0] ?? "—"}</span>
                <span className="text-muted-foreground">Sample Code:</span>
                <span>{activeReport.sampleCode ?? "—"}</span>
                <span className="text-muted-foreground">Card Status:</span>
                <StatusBadge>Completed</StatusBadge>
              </div>
            </div>
          </div>

          {/* Score + Parameters */}
          <div className="grid gap-6 lg:grid-cols-12 items-center">
            <div className="lg:col-span-4 flex flex-col items-center justify-center text-center p-4 border border-border/40 rounded-xl bg-accent/5">
              <span className="text-sm font-semibold text-muted-foreground mb-3">
                Overall Soil Index
              </span>
              <ScoreGauge score={activeReport.overall_health_score} size={150} />
            </div>
            <div className="lg:col-span-8 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Soil Parameter</TableHead>
                    <TableHead className="text-center">Measured Value</TableHead>
                    <TableHead className="text-center">Reference Range</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parameters.map((p) => (
                    <TableRow key={p.label}>
                      <TableCell className="font-semibold">{p.label}</TableCell>
                      <TableCell className="text-center font-mono text-sm">
                        {p.value} {p.unit}
                      </TableCell>
                      <TableCell className="text-center text-muted-foreground text-xs">
                        {p.range} {p.unit}
                      </TableCell>
                      <TableCell className="text-right">
                        <StatusBadge>{statusForValue(p.label, p.value)}</StatusBadge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Recommendations */}
          {activeReport.recommendations && activeReport.recommendations.length > 0 && (
            <div className="border-t border-border/60 pt-6 space-y-3">
              <h4 className="font-bold text-sm text-primary">Recommendations</h4>
              <div className="grid gap-3 sm:grid-cols-2">
                {activeReport.recommendations.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-lg bg-accent/25 border border-accent/40 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {rec.parameter}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          rec.severity === "high"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-warning/15 text-warning-foreground"
                        }`}
                      >
                        {rec.severity.charAt(0).toUpperCase() + rec.severity.slice(1)}
                      </span>
                    </div>
                    <p className="text-sm">{rec.advice_text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Disclaimer */}
          <div className="space-y-3.5 border-t border-border/60 pt-6 text-xs text-muted-foreground">
            <h4 className="font-bold text-foreground">Agricultural Guidance & Advisory Notice</h4>
            <p className="leading-relaxed">{DISCLAIMER}</p>
            <div className="flex justify-between items-center pt-2 border-t border-border/20">
              <span className="text-primary font-bold text-xs">SoilSmart — Digital Soil Health Card System</span>
              <span>Authorized Signature: Nellore Soil Director</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
