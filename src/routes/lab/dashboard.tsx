import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Beaker, Clock, ClipboardList, CheckCircle, ArrowRight, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/soil/PageHeader";
import { MetricCard } from "@/components/soil/MetricCard";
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
import { labApi, type LabDashboard, type ApiSample } from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/lab/dashboard")({
  component: LabDashboard,
});

function displayStatus(status: string): string {
  if (status === "completed") return "Completed";
  if (status === "testing" || status === "received") return "Processing";
  return "Pending";
}

function LabDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<LabDashboard | null>(null);
  const [samples, setSamples] = useState<ApiSample[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([labApi.dashboard(), labApi.samples()])
      .then(([dashData, samplesData]) => {
        setStats(dashData);
        setSamples(samplesData);
      })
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

  const total = (stats?.pending ?? 0) + (stats?.testing ?? 0) + (stats?.completed ?? 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user?.full_name ?? "Laboratory"}`}
        description="Monitor soil samples processing status and enter chemical test results."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link to="/lab/samples">
                <Beaker className="size-4" /> View Sample Queue
              </Link>
            </Button>
            <Button asChild>
              <Link to="/lab/results">
                <ClipboardList className="size-4" /> Enter Test Results
              </Link>
            </Button>
          </div>
        }
      />

      {/* Lab Stats Metric Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total Assigned Samples"
          value={total}
          hint="Cumulative received queue"
          icon={Beaker}
        />
        <MetricCard
          label="Pending Registration"
          value={stats?.pending ?? 0}
          hint="Awaiting physical storage check"
          icon={Clock}
        />
        <MetricCard
          label="In Processing"
          value={stats?.testing ?? 0}
          hint="Chemical testing ongoing"
          icon={ClipboardList}
        />
        <MetricCard
          label="Completed Reports"
          value={stats?.completed ?? 0}
          hint="Validated Soil Health Cards"
          icon={CheckCircle}
        />
      </div>

      {/* Recent Samples Queue */}
      <Card className="border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">Recent Soil Samples Queue</CardTitle>
            <CardDescription>Latest samples allocated to this facility</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild className="gap-1.5 text-primary">
            <Link to="/lab/samples">
              Full Queue
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sample ID</TableHead>
                  <TableHead>Farmer Name</TableHead>
                  <TableHead>Field Plot</TableHead>
                  <TableHead>Collection Date</TableHead>
                  <TableHead>Analysis Status</TableHead>
                  <TableHead className="w-[100px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {samples.slice(0, 4).map((sample) => (
                  <TableRow key={sample.id}>
                    <TableCell className="font-semibold text-primary">{sample.sample_code}</TableCell>
                    <TableCell>{sample.farmer_name}</TableCell>
                    <TableCell>{sample.field_name}</TableCell>
                    <TableCell>{sample.collection_date}</TableCell>
                    <TableCell>
                      <StatusBadge>{displayStatus(sample.status)}</StatusBadge>
                    </TableCell>
                    <TableCell className="text-right">
                      {sample.status !== "completed" ? (
                        <Button variant="ghost" size="sm" asChild className="h-8 text-primary">
                          <Link to="/lab/results" search={{ sampleId: String(sample.id) }}>
                            Record
                          </Link>
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground italic px-2">Ready</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
