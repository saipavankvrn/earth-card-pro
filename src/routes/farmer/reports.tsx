import { createFileRoute, Link } from "@tanstack/react-router";
import * as z from "zod";
import {
  Printer,
  Download,
  ArrowLeft,
  FlaskConical,
  Calendar,
  Building2,
  User,
  Sprout,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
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
import { DemoNotice } from "@/components/soil/DemoNotice";
import { toast } from "sonner";
import {
  farmer,
  soilTests,
  historyTests,
  soilParameters,
  RECOMMENDATION_DISCLAIMER,
  NutrientStatus,
} from "@/lib/mock-data";

const reportsSearchSchema = z.object({
  sampleId: z.string().optional(),
});

export const Route = createFileRoute("/farmer/reports")({
  validateSearch: (search) => reportsSearchSchema.parse(search),
  component: FarmerReports,
});

function FarmerReports() {
  const { sampleId } = Route.useSearch();

  // Find the selected completed test
  const completedTests = soilTests.filter((t) => t.status === "Completed");

  const activeTest = completedTests.find((t) => t.sampleId === sampleId) || completedTests[0];

  if (!activeTest) {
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

  // Find matching parameter details from history or fall back to default soilParameters
  const historyMatch = historyTests.find((h) => h.sampleId === activeTest.sampleId);

  const getNutrientStatus = (key: string, value: number): NutrientStatus => {
    if (key === "n") return value < 60 ? "LOW" : value > 120 ? "HIGH" : "GOOD";
    if (key === "p") return value < 20 ? "LOW" : value > 50 ? "HIGH" : "GOOD";
    if (key === "k") return value < 60 ? "LOW" : value > 140 ? "HIGH" : "GOOD";
    if (key === "ph") return value < 6.0 ? "LOW" : value > 7.5 ? "HIGH" : "NORMAL";
    if (key === "moisture") return value < 25 ? "LOW" : value > 45 ? "HIGH" : "NORMAL";
    if (key === "oc") return value < 0.5 ? "MEDIUM" : value > 0.9 ? "HIGH" : "GOOD";
    return "NORMAL";
  };

  const activeParameters = soilParameters.map((p) => {
    if (!historyMatch) return p;
    let val = p.value;
    if (p.key === "n") val = historyMatch.n;
    else if (p.key === "p") val = historyMatch.p;
    else if (p.key === "k") val = historyMatch.k;
    else if (p.key === "ph") val = historyMatch.ph;
    else if (p.key === "moisture") val = historyMatch.moisture;
    else if (p.key === "oc") val = historyMatch.oc;

    return {
      ...p,
      value: val,
      status: getNutrientStatus(p.key, val),
    };
  });

  const activeScore = historyMatch ? historyMatch.score : activeTest.score || 70;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    toast.success(`Downloading PDF report for sample ${activeTest.sampleId}...`);
  };

  return (
    <div className="space-y-6">
      {/* Header and top commands */}
      <PageHeader
        title="Soil Health Card"
        description="Official Digital Soil Health Report certificate issued under agricultural guidelines."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrint} className="flex items-center gap-1">
              <Printer className="size-4" /> Print Certificate
            </Button>
            <Button onClick={handleDownload} className="flex items-center gap-1">
              <Download className="size-4" /> Download PDF
            </Button>
          </div>
        }
      />

      <DemoNotice text="Demonstration report certificate. This view represents the structured Soil Health Card which will be generated dynamically once connected to the Flask API." />

      {/* Select Report drop-down selector (frontend helper) */}
      <div className="flex items-center gap-2 bg-card border border-border p-3 rounded-xl shadow-xs">
        <span className="text-sm font-semibold">Select Report:</span>
        <div className="flex flex-wrap gap-2">
          {completedTests.map((t) => (
            <Button
              key={t.id}
              variant={t.sampleId === activeTest.sampleId ? "default" : "outline"}
              size="sm"
              asChild
            >
              <Link to="/farmer/reports" search={{ sampleId: t.sampleId }}>
                {t.fieldName} ({t.date})
              </Link>
            </Button>
          ))}
        </div>
      </div>

      {/* Official Certificate Layout */}
      <Card className="border-2 border-primary/20 shadow-md print:border-0 print:shadow-none">
        {/* Certificate Header Banner */}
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
            <p className="text-xs text-muted-foreground font-medium">Certificate ID</p>
            <p className="text-lg font-bold text-primary">{activeTest.sampleId}</p>
          </div>
        </div>

        {/* Certificate Metadata */}
        <CardContent className="p-6 sm:p-8 space-y-6">
          <div className="grid gap-6 md:grid-cols-2 text-sm border-b border-border/60 pb-6">
            {/* Farmer Info */}
            <div className="space-y-3">
              <h3 className="font-bold text-base border-b border-border/40 pb-1.5 text-primary/95 flex items-center gap-1.5">
                <User className="size-4 text-primary" /> Farmer Information
              </h3>
              <div className="grid grid-cols-2 gap-y-2">
                <span className="text-muted-foreground">Name:</span>
                <span className="font-semibold">{farmer.name}</span>

                <span className="text-muted-foreground">Village:</span>
                <span>{farmer.village}</span>

                <span className="text-muted-foreground">District / State:</span>
                <span>
                  {farmer.district}, {farmer.state}
                </span>

                <span className="text-muted-foreground">Registered Crop:</span>
                <span>{activeTest.fieldId === "fld-b" ? "Groundnut" : "Paddy"}</span>
              </div>
            </div>

            {/* Test/Lab Info */}
            <div className="space-y-3">
              <h3 className="font-bold text-base border-b border-border/40 pb-1.5 text-primary/95 flex items-center gap-1.5">
                <FlaskConical className="size-4 text-primary" /> Sample & Analysis details
              </h3>
              <div className="grid grid-cols-2 gap-y-2">
                <span className="text-muted-foreground">Laboratory:</span>
                <span>{activeTest.laboratory}</span>

                <span className="text-muted-foreground">Collection Date:</span>
                <span>{activeTest.collectionDate}</span>

                <span className="text-muted-foreground">Analysis Date:</span>
                <span>{activeTest.date}</span>

                <span className="text-muted-foreground">Card Status:</span>
                <span>
                  <StatusBadge>{activeTest.status}</StatusBadge>
                </span>
              </div>
            </div>
          </div>

          {/* Certificate Measurements Section */}
          <div className="grid gap-6 lg:grid-cols-12 items-center">
            {/* Health Score Gauge */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center text-center p-4 border border-border/40 rounded-xl bg-accent/5">
              <span className="text-sm font-semibold text-muted-foreground mb-3">
                Overall Soil Index
              </span>
              <ScoreGauge score={activeScore} size={150} />
            </div>

            {/* Chemical Parameters Table */}
            <div className="lg:col-span-8 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Soil Parameter</TableHead>
                    <TableHead className="text-center">Measured Value</TableHead>
                    <TableHead className="text-center">Reference Range</TableHead>
                    <TableHead className="text-right">Nutrient Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeParameters.map((p) => (
                    <TableRow key={p.key}>
                      <TableCell className="font-semibold">{p.label}</TableCell>
                      <TableCell className="text-center font-mono text-sm">
                        {p.value} {p.unit}
                      </TableCell>
                      <TableCell className="text-center text-muted-foreground text-xs">
                        {p.min} – {p.max} {p.unit}
                      </TableCell>
                      <TableCell className="text-right">
                        <StatusBadge>{p.status}</StatusBadge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Disclaimers & Advice Footer */}
          <div className="space-y-3.5 border-t border-border/60 pt-6 text-xs text-muted-foreground">
            <h4 className="font-bold text-foreground flex items-center gap-1.5">
              Agricultural Guidance & Advisory Notice
            </h4>
            <p className="leading-relaxed">{RECOMMENDATION_DISCLAIMER}</p>
            <div className="flex justify-between items-center pt-2 border-t border-border/20">
              <Button
                variant="link"
                size="sm"
                asChild
                className="p-0 h-auto text-xs text-primary font-bold"
              >
                <Link to="/farmer/recommendations">
                  View corrective agricultural recommendations →
                </Link>
              </Button>
              <span>Authorized Signature: Nellore Soil Director</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
