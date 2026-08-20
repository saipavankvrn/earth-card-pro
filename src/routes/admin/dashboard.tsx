import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Users,
  Building2,
  FlaskConical,
  FileCheck,
  ShieldCheck,
  LineChart,
  Plus,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { PageHeader } from "@/components/soil/PageHeader";
import { MetricCard } from "@/components/soil/MetricCard";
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
import { adminStats, testsOverTime, adminReports, statusDistribution } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/dashboard")({
  component: AdminDashboard,
});

function AdminDashboard() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Control Panel"
        description="Oversee user accounts, registered laboratories, and global soil report registries."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link to="/admin/users">
                <Users className="size-4" /> Manage Users
              </Link>
            </Button>
            <Button asChild>
              <Link to="/admin/laboratories">
                <Building2 className="size-4" /> Add Laboratory
              </Link>
            </Button>
          </div>
        }
      />

      {/* Admin metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard
          label="Registered Farmers"
          value={adminStats.farmers}
          hint="Total farmer accounts"
          icon={Users}
        />
        <MetricCard
          label="Active Laboratories"
          value={adminStats.laboratories}
          hint="Testing centers list"
          icon={Building2}
        />
        <MetricCard
          label="Soil Tests Total"
          value={adminStats.soilTests}
          hint="Total registered samples"
          icon={FlaskConical}
        />
        <MetricCard
          label="Completed Cards"
          value={adminStats.completedReports}
          hint="Reports dispatched"
          icon={FileCheck}
        />
        <MetricCard
          label="Average Soil Score"
          value={`${adminStats.averageScore}/100`}
          hint="Regional aggregate index"
          icon={LineChart}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Recent testing volumes */}
        <div className="lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Monthly Testing Activity</CardTitle>
              <CardDescription>
                Published Soil Health Cards trend over the last 6 months
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={testsOverTime}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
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
                      name="Reports Published"
                      fill="var(--primary)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Global report registers */}
        <div className="lg:col-span-5 flex flex-col">
          <Card className="flex-1 flex flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Intake State Distribution</CardTitle>
              <CardDescription>Analysis distribution of sample workflows</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 flex-1">
              {statusDistribution.map((st) => (
                <div key={st.name} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold">{st.name}</span>
                    <span className="text-muted-foreground">{st.value} reports</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-accent">
                    <div
                      className={`h-2 rounded-full ${
                        st.name === "Completed"
                          ? "bg-success"
                          : st.name === "Processing"
                            ? "bg-warning"
                            : "bg-info"
                      }`}
                      style={{ width: `${(st.value / adminStats.soilTests) * 100}%` }}
                    />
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
