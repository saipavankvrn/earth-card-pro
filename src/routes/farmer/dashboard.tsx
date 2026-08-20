import { createFileRoute, Link } from "@tanstack/react-router";
import {
  FileText,
  MapPinned,
  FlaskConical,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  Plus,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  farmer,
  soilParameters,
  soilHealthScore,
  fields,
  soilTests,
  scoreTrend,
  recommendations,
} from "@/lib/mock-data";

export const Route = createFileRoute("/farmer/dashboard")({
  component: FarmerDashboard,
});

function FarmerDashboard() {
  const completedTestsCount = soilTests.filter((t) => t.status === "Completed").length;
  const pendingTestsCount = soilTests.filter((t) => t.status !== "Completed").length;
  const activeFieldsCount = fields.length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${farmer.name}`}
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
                <FlaskConical className="size-4" /> Schedule Soil Test
              </Link>
            </Button>
          </div>
        }
      />

      {/* Metric Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total Soil Tests"
          value={completedTestsCount}
          hint="Completed test cards"
          icon={FlaskConical}
        />
        <MetricCard
          label="Latest Soil Health"
          value={`${soilHealthScore}/100`}
          hint="Good soil quality rating"
          icon={TrendingUp}
        />
        <MetricCard
          label="Active Fields"
          value={activeFieldsCount}
          hint="Registered crop zones"
          icon={MapPinned}
        />
        <MetricCard
          label="Pending Reports"
          value={pendingTestsCount}
          hint="Samples in laboratory queue"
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
                <CardDescription>Based on your latest sample: Field A</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center pb-2">
                <ScoreGauge score={soilHealthScore} size={180} />
                <p className="mt-4 text-sm text-muted-foreground max-w-xs">
                  Your soil is in a good nutrient band but would benefit from targeted Nitrogen
                  application.
                </p>
              </CardContent>
            </Card>

            {/* Nutrient Overview */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Nutrient Reference Band</CardTitle>
                <CardDescription>Values measured in kg/acre or percentages</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3.5">
                {soilParameters.slice(0, 4).map((p) => (
                  <div
                    key={p.key}
                    className="flex items-center justify-between text-sm border-b border-border/40 pb-2 last:border-0 last:pb-0"
                  >
                    <div>
                      <p className="font-semibold">{p.label}</p>
                      <p className="text-xs text-muted-foreground">
                        Measured: {p.value} {p.unit}
                      </p>
                    </div>
                    <StatusBadge>{p.status}</StatusBadge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Soil Health Trend Area Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Soil Health Score Trend</CardTitle>
              <CardDescription>Aggregated index progress of Field A during 2026</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={scoreTrend}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="oklch(0.9 0.012 130 / 40%)"
                    />
                    <XAxis
                      dataKey="month"
                      stroke="oklch(0.53 0.02 140)"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      domain={[40, 100]}
                      stroke="oklch(0.53 0.02 140)"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        borderColor: "var(--border)",
                        borderRadius: "var(--radius)",
                      }}
                      labelStyle={{ fontWeight: "bold" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      name="Health Index"
                      stroke="var(--primary)"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#scoreColor)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Recommendations & Activity */}
        <div className="space-y-6 lg:col-span-4">
          {/* Urgent Recommendations */}
          <Card className="flex flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertTriangle className="size-4.5 text-warning" />
                Actionable Advice
              </CardTitle>
              <CardDescription>Critical fixes derived from your latest test</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 flex-1">
              {recommendations.slice(0, 2).map((rec) => (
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
                        rec.severity === "High"
                          ? "bg-destructive/10 text-destructive"
                          : "bg-warning/15 text-warning-foreground"
                      }`}
                    >
                      {rec.severity} Severity
                    </span>
                  </div>
                  <p className="text-sm font-semibold">{rec.recommendation}</p>
                  <p className="text-xs text-muted-foreground">{rec.reason}</p>
                </div>
              ))}
            </CardContent>
            <div className="p-4 border-t border-border">
              <Button variant="ghost" className="w-full justify-between" asChild>
                <Link to="/farmer/recommendations">
                  View All Recommendations
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Recent Soil Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {soilTests.slice(0, 3).map((t) => (
                <div key={t.id} className="flex gap-3 text-sm">
                  <span className="flex size-7 items-center justify-center rounded-full bg-accent text-accent-foreground shrink-0 mt-0.5">
                    <FlaskConical className="size-3.5" />
                  </span>
                  <div className="space-y-0.5">
                    <p className="font-semibold">Sample {t.sampleId} status updated</p>
                    <p className="text-xs text-muted-foreground">
                      Field: {t.fieldName} · status:{" "}
                      <span className="font-medium text-foreground">{t.status}</span>
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
