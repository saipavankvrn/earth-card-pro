import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  FileText,
  MapPinned,
  FlaskConical,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  Loader2,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { PageHeader } from "@/components/soil/PageHeader";
import { MetricCard } from "@/components/soil/MetricCard";
import { ScoreGauge } from "@/components/soil/ScoreGauge";
import { StatusBadge } from "@/components/soil/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRequireAuth } from "@/lib/auth";
import { farmerApi, type FarmerDashboard, type ApiReport } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/farmer/dashboard")({
  component: FarmerDashboard,
});

function FarmerDashboard() {
  const { user } = useRequireAuth();
  const [data, setData] = useState<FarmerDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    farmerApi
      .dashboard()
      .then(setData)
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

  const latestReport = data?.latest_report ?? null;
  const latestScore = data?.latest_score ?? 0;

  // Build nutrient summary from latest report for display
  const nutrients = latestReport
    ? [
        { label: "Nitrogen (N)", value: latestReport.nitrogen, unit: "kg/ha" },
        { label: "Phosphorus (P)", value: latestReport.phosphorus, unit: "kg/ha" },
        { label: "Potassium (K)", value: latestReport.potassium, unit: "kg/ha" },
        { label: "pH", value: latestReport.ph, unit: "" },
      ]
    : [];

  // Build simple score trend from report
  const scoreTrend = latestReport
    ? [{ month: latestReport.date ?? "Latest", score: latestReport.overall_health_score }]
    : [];

  const recommendations = latestReport?.recommendations ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.full_name ?? "Farmer"}`}
        description="Here is an overview of your fields and latest soil health reports."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link to="/farmer/fields">
                <MapPinned className="size-4" /> Manage Fields
              </Link>
            </Button>
            <Button asChild>
              <Link to="/farmer/tests">
                <FlaskConical className="size-4" /> View Soil Tests
              </Link>
            </Button>
          </div>
        }
      />

      {/* Metric Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Active Fields"
          value={data?.total_fields ?? 0}
          hint="Registered crop zones"
          icon={MapPinned}
        />
        <MetricCard
          label="Latest Soil Health"
          value={latestScore > 0 ? `${latestScore}/100` : "N/A"}
          hint="Most recent health card score"
          icon={TrendingUp}
        />
        <MetricCard
          label="Active Samples"
          value={data?.active_samples ?? 0}
          hint="Samples in laboratory queue"
          icon={FlaskConical}
        />
        <MetricCard
          label="Latest Report"
          value={latestReport ? latestReport.report_number : "—"}
          hint={latestReport ? `Tested: ${latestReport.date ?? latestReport.tested_at?.split("T")[0]}` : "No reports yet"}
          icon={FileText}
        />
      </div>

      {/* Main Dashboard Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column - Health Gauge & Nutrients */}
        <div className="space-y-6 lg:col-span-8">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Health Score Gauge */}
            <Card className="flex flex-col items-center justify-center p-6 text-center">
              <CardHeader className="p-0 pb-4 text-center">
                <CardTitle className="text-lg">Overall Soil Health Score</CardTitle>
                <CardDescription>
                  {latestReport?.fieldName
                    ? `Based on your latest sample: ${latestReport.fieldName}`
                    : "No reports available yet"}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center pb-2">
                <ScoreGauge score={latestScore} size={180} />
                {latestScore > 0 && (
                  <p className="mt-4 text-sm text-muted-foreground max-w-xs">
                    {latestScore >= 81
                      ? "Excellent soil quality. Maintain current practices."
                      : latestScore >= 61
                        ? "Good soil quality. Minor improvements recommended."
                        : latestScore >= 41
                          ? "Fair soil quality. Follow the recommendations below."
                          : "Poor soil quality. Immediate intervention required."}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Nutrient Overview */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Nutrient Reference Band</CardTitle>
                <CardDescription>Values from latest completed soil test</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3.5">
                {nutrients.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No test data available.</p>
                ) : (
                  nutrients.map((n) => (
                    <div
                      key={n.label}
                      className="flex items-center justify-between text-sm border-b border-border/40 pb-2 last:border-0 last:pb-0"
                    >
                      <div>
                        <p className="font-semibold">{n.label}</p>
                        <p className="text-xs text-muted-foreground">
                          Measured: {n.value} {n.unit}
                        </p>
                      </div>
                      <StatusBadge>
                        {n.label === "pH"
                          ? n.value >= 6.0 && n.value <= 7.5
                            ? "NORMAL"
                            : "LOW"
                          : n.value > 0
                            ? "MEDIUM"
                            : "LOW"}
                      </StatusBadge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Soil Health Trend Area Chart */}
          {scoreTrend.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Soil Health Score Trend</CardTitle>
                <CardDescription>Aggregated index progress from available reports</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[240px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={scoreTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="oklch(0.9 0.012 130 / 40%)" />
                      <XAxis dataKey="month" stroke="oklch(0.53 0.02 140)" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis domain={[40, 100]} stroke="oklch(0.53 0.02 140)" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)", borderRadius: "var(--radius)" }}
                        labelStyle={{ fontWeight: "bold" }}
                      />
                      <Area type="monotone" dataKey="score" name="Health Index" stroke="var(--primary)" strokeWidth={2.5} fillOpacity={1} fill="url(#scoreColor)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column - Recommendations */}
        <div className="space-y-6 lg:col-span-4">
          <Card className="flex flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertTriangle className="size-4.5 text-warning" />
                Actionable Advice
              </CardTitle>
              <CardDescription>Recommendations derived from your latest test</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 flex-1">
              {recommendations.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No recommendations yet. Submit a soil test to get started.
                </p>
              ) : (
                recommendations.slice(0, 2).map((rec) => (
                  <div
                    key={rec.id}
                    className="space-y-1.5 rounded-lg bg-accent/25 border border-accent/40 p-3"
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
                        {rec.severity.charAt(0).toUpperCase() + rec.severity.slice(1)} Severity
                      </span>
                    </div>
                    <p className="text-sm font-semibold">{rec.advice_text}</p>
                    <p className="text-xs text-muted-foreground">
                      Current: {rec.current_value} · Optimal: {rec.optimal_range}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
            <div className="p-4 border-t border-border">
              <Button variant="ghost" className="w-full justify-between" asChild>
                <Link to="/farmer/reports">
                  View All Reports
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
