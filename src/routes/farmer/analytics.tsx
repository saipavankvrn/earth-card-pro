import { createFileRoute } from "@tanstack/react-router";
import {
  LineChart,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Line,
} from "recharts";
import { PageHeader } from "@/components/soil/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { scoreTrend, historyTests, soilParameters } from "@/lib/mock-data";

export const Route = createFileRoute("/farmer/analytics")({
  component: FarmerAnalytics,
});

function FarmerAnalytics() {
  // Format history data for charts
  const historyData = historyTests.map((t) => ({
    name: t.label.split(" ")[0], // Get month name
    score: t.score,
    n: t.n,
    p: t.p,
    k: t.k,
    ph: t.ph,
    oc: t.oc,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Soil Analytics"
        description="Visualize nutrient status variations and general health metrics progression over past harvests."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* NPK Nutrient Levels Chart */}
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle className="text-lg">Macronutrient Content (N, P, K)</CardTitle>
            <CardDescription>Measured in kg/acre over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={historyData} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="oklch(0.9 0.012 130 / 40%)"
                  />
                  <XAxis
                    dataKey="name"
                    stroke="oklch(0.53 0.02 140)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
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
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} />
                  <Bar
                    dataKey="n"
                    name="Nitrogen (N)"
                    fill="var(--chart-1)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="p"
                    name="Phosphorus (P)"
                    fill="var(--chart-2)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="k"
                    name="Potassium (K)"
                    fill="var(--chart-3)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Soil Index Progression */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg">Soil Health Index</CardTitle>
            <CardDescription>Aggregate rating comparison (0-100)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historyData} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="oklch(0.9 0.012 130 / 40%)"
                  />
                  <XAxis
                    dataKey="name"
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
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    name="Health Index"
                    stroke="var(--primary)"
                    strokeWidth={3}
                    dot={{ stroke: "var(--primary)", strokeWidth: 2, r: 4, fill: "var(--card)" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Parameter Cards Overview Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {soilParameters.map((p) => {
          const valStart = historyTests[0]
            ? (historyTests[0] as unknown as Record<string, number>)[p.key]
            : p.value;
          const valLatest = p.value;
          const diff = valLatest - valStart;
          const isPos = diff >= 0;

          return (
            <Card key={p.key} className="p-5 shadow-xs border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {p.label}
                  </p>
                  <p className="metric-number text-2xl font-extrabold mt-1">
                    {p.value} {p.unit}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    isPos ? "bg-success/12 text-success" : "bg-destructive/10 text-destructive"
                  }`}
                >
                  {isPos ? "+" : ""}
                  {diff.toFixed(p.key === "oc" ? 2 : 1)} {p.unit} (YTD)
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-3 leading-relaxed">{p.description}</p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
