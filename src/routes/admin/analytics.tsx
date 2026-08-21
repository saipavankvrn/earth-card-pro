import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/soil/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { adminApi, type AdminAnalytics } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/analytics")({
  component: AdminAnalyticsPage,
});

const PIE_COLORS = ["var(--destructive)", "var(--warning)", "var(--primary)", "var(--success)"];

function AdminAnalyticsPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .analytics()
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

  const testsOverTime = data?.testsOverTime ?? [];
  const healthDistribution = data?.healthDistribution ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Regional Soil Analytics"
        description="Verify testing center output volumes and overall soil wellness curves."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Chart 1: Tests Over Time */}
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle className="text-lg">Aggregate Test Volume</CardTitle>
            <CardDescription>
              Published Soil Health Cards trend over the last 6 months
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={testsOverTime}
                  margin={{ top: 15, right: 10, left: -20, bottom: 0 }}
                >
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
                  <Bar
                    dataKey="tests"
                    name="Tests Completed"
                    fill="var(--primary)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Chart 3: Soil Health Score Distribution */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg">Soil Quality Distribution</CardTitle>
            <CardDescription>Breakdown of all completed cards</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center">
            <div className="h-[230px] w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={healthDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="count"
                    nameKey="band"
                  >
                    {healthDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      borderColor: "var(--border)",
                      borderRadius: "var(--radius)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Custom Legend */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs mt-2 w-full max-w-xs">
              {healthDistribution.map((entry, index) => (
                <div key={entry.band} className="flex items-center gap-1.5">
                  <span
                    className="size-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: PIE_COLORS[index] }}
                  />
                  <span className="truncate text-muted-foreground">{entry.band}:</span>
                  <span className="font-bold text-foreground">{entry.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
