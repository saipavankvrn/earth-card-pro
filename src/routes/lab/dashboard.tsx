import { createFileRoute, Link } from "@tanstack/react-router";
import { Beaker, Clock, ClipboardList, CheckCircle, ArrowRight } from "lucide-react";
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
import { labStats, labSamples } from "@/lib/mock-data";

export const Route = createFileRoute("/lab/dashboard")({
  component: LabDashboard,
});

function LabDashboard() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Laboratory Dashboard"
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
          value={labStats.total}
          hint="Cumulative received queue"
          icon={Beaker}
        />
        <MetricCard
          label="Pending Registration"
          value={labStats.pending}
          hint="Awaiting physical storage check"
          icon={Clock}
        />
        <MetricCard
          label="In Processing"
          value={labStats.processing}
          hint="Chemical testing ongoing"
          icon={ClipboardList}
        />
        <MetricCard
          label="Completed Reports"
          value={labStats.completed}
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
              Full Queue Queue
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
                {labSamples.slice(0, 4).map((sample) => (
                  <TableRow key={sample.id}>
                    <TableCell className="font-semibold text-primary">{sample.sampleId}</TableCell>
                    <TableCell>{sample.farmer}</TableCell>
                    <TableCell>{sample.field}</TableCell>
                    <TableCell>{sample.collectionDate}</TableCell>
                    <TableCell>
                      <StatusBadge>{sample.status}</StatusBadge>
                    </TableCell>
                    <TableCell className="text-right">
                      {sample.status !== "Completed" ? (
                        <Button variant="ghost" size="sm" asChild className="h-8 text-primary">
                          <Link to="/lab/results" search={{ sampleId: sample.sampleId }}>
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
