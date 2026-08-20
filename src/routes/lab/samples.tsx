import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Beaker, Search, Plus, Filter } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/soil/PageHeader";
import { StatusBadge } from "@/components/soil/StatusBadge";
import { EmptyState } from "@/components/soil/States";
import { toast } from "sonner";
import { labSamples as initialSamples, farmersList, TestStatus } from "@/lib/mock-data";

export const Route = createFileRoute("/lab/samples")({
  component: LabSamples,
});

interface SampleItem {
  id: string;
  sampleId: string;
  farmer: string;
  field: string;
  collectionDate: string;
  status: TestStatus;
}

function LabSamples() {
  const [samples, setSamples] = useState<SampleItem[]>(initialSamples);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Form states
  const [formFarmer, setFormFarmer] = useState("");
  const [formField, setFormField] = useState("");
  const [formDate, setFormDate] = useState("");

  const filteredSamples = samples.filter((s) => {
    const matchesSearch =
      s.sampleId.toLowerCase().includes(search.toLowerCase()) ||
      s.farmer.toLowerCase().includes(search.toLowerCase()) ||
      s.field.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      filterStatus === "all" || s.status.toLowerCase() === filterStatus.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  const handleAddSample = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formFarmer || !formField || !formDate) {
      toast.error("Please fill in all intake fields.");
      return;
    }
    const intakeId = `SS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newSample: SampleItem = {
      id: `ls-${Math.random().toString(36).substr(2, 4)}`,
      sampleId: intakeId,
      farmer: formFarmer,
      field: formField,
      collectionDate: formDate,
      status: "Pending",
    };
    setSamples([newSample, ...samples]);
    setIsAddOpen(false);
    resetForm();
    toast.success(`Soil sample ${intakeId} registered successfully.`);
  };

  const resetForm = () => {
    setFormFarmer("");
    setFormField("");
    setFormDate("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Soil Samples Queue"
        description="View all active intakes, search records, and register new sample batches."
        actions={
          <Button onClick={() => setIsAddOpen(true)} className="flex items-center gap-1">
            <Plus className="size-4" /> Register Intake
          </Button>
        }
      />

      {/* Filter and Search Bar */}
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

      {/* Samples Table */}
      {filteredSamples.length === 0 ? (
        <EmptyState
          title="No samples registered"
          description="Adjust your filters or add a new intake batch to the queue."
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
                    <TableHead className="w-[120px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSamples.map((sample) => (
                    <TableRow key={sample.id}>
                      <TableCell className="font-semibold text-primary">
                        {sample.sampleId}
                      </TableCell>
                      <TableCell>{sample.farmer}</TableCell>
                      <TableCell>{sample.field}</TableCell>
                      <TableCell>{sample.collectionDate}</TableCell>
                      <TableCell>
                        <StatusBadge>{sample.status}</StatusBadge>
                      </TableCell>
                      <TableCell className="text-right">
                        {sample.status !== "Completed" ? (
                          <Button variant="outline" size="sm" asChild className="h-8">
                            <Link to="/lab/results" search={{ sampleId: sample.sampleId }}>
                              Enter Results
                            </Link>
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground italic px-2">
                            Published
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Register Intake Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <form onSubmit={handleAddSample}>
            <DialogHeader>
              <DialogTitle>Register Soil Sample</DialogTitle>
              <DialogDescription>
                Input receipt metadata for physical sample containers.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1">
                <Label htmlFor="farmer-select">Farmer Client</Label>
                <select
                  id="farmer-select"
                  value={formFarmer}
                  onChange={(e) => setFormFarmer(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select a farmer...</option>
                  {farmersList.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="field-input">Farmer Field / Plot Name</Label>
                <Input
                  id="field-input"
                  value={formField}
                  onChange={(e) => setFormField(e.target.value)}
                  placeholder="e.g. Canal Zone"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="date-input">Collection Date</Label>
                <Input
                  id="date-input"
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Register Container</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
