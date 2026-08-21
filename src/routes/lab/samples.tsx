import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Beaker, Search, Filter, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/soil/PageHeader";
import { StatusBadge } from "@/components/soil/StatusBadge";
import { EmptyState } from "@/components/soil/States";
import { toast } from "sonner";
import { labApi, type ApiSample } from "@/lib/api";

export const Route = createFileRoute("/lab/samples")({
  component: LabSamples,
});

function displayStatus(status: string): string {
  if (status === "completed") return "Completed";
  if (status === "testing") return "Processing";
  if (status === "received") return "Processing";
  return "Pending";
}

function LabSamples() {
  const [samples, setSamples] = useState<ApiSample[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    labApi
      .samples()
      .then(setSamples)
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredSamples = samples.filter((s) => {
    const matchesSearch =
      s.sample_code.toLowerCase().includes(search.toLowerCase()) ||
      s.farmer_name.toLowerCase().includes(search.toLowerCase()) ||
      s.field_name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      filterStatus === "all" || displayStatus(s.status).toLowerCase() === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleUpdateStatus = async (sample: ApiSample, newStatus: string) => {
    try {
      const updated = await labApi.updateSampleStatus(sample.id, newStatus);
      setSamples((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      toast.success(`Sample ${sample.sample_code} status updated.`);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to update status.");
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Soil Samples Queue"
        description="View all active intakes, search records, and update analysis statuses."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-card border border-border p-4 rounded-xl shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by sample ID, farmer name, or plot..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="size-4 text-muted-foreground shrink-0" />
          <Label htmlFor="status-filter" className="text-sm font-medium shrink-0">
            Analysis Status:
          </Label>
          <select
            id="status-filter"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
          >
            <option value="all">All States</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {filteredSamples.length === 0 ? (
        <EmptyState
          title="No samples registered"
          description="Adjust your filters to see samples."
          icon={Beaker}
        />
      ) : (
        <Card className="shadow-xs border border-border">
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
                    <TableHead className="w-[200px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSamples.map((sample) => {
                    const isCompleted = sample.status === "completed";
                    return (
                      <TableRow key={sample.id}>
                        <TableCell className="font-semibold text-primary">
                          {sample.sample_code}
                        </TableCell>
                        <TableCell>{sample.farmer_name}</TableCell>
                        <TableCell>{sample.field_name}</TableCell>
                        <TableCell>{sample.collection_date}</TableCell>
                        <TableCell>
                          <StatusBadge>{displayStatus(sample.status)}</StatusBadge>
                        </TableCell>
                        <TableCell className="text-right flex gap-2 justify-end">
                          {!isCompleted && (
                            <>
                              {sample.status === "collected" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 text-xs"
                                  onClick={() => handleUpdateStatus(sample, "testing")}
                                >
                                  Mark Testing
                                </Button>
                              )}
                              <Button variant="outline" size="sm" asChild className="h-8">
                                <Link to="/lab/results" search={{ sampleId: String(sample.id) }}>
                                  Enter Results
                                </Link>
                              </Button>
                            </>
                          )}
                          {isCompleted && (
                            <span className="text-xs text-muted-foreground italic px-2">
                              Published
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
