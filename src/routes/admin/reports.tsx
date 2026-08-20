import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { FileText, Search, Filter, Eye } from "lucide-react";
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
import { adminReports as initialReports } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/reports")({
  component: AdminReports,
});

interface ReportItem {
  id: string;
  sampleId: string;
  farmer: string;
  lab: string;
  date: string;
  status: "Pending" | "Processing" | "Completed";
  score: number | null;
}

function AdminReports() {
  const [reports, setReports] = useState<ReportItem[]>(initialReports);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const filteredReports = reports.filter((r) => {
    const matchesSearch =
      r.sampleId.toLowerCase().includes(search.toLowerCase()) ||
      r.farmer.toLowerCase().includes(search.toLowerCase()) ||
      r.lab.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      filterStatus === "all" || r.status.toLowerCase() === filterStatus.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Soil Reports Registry"
        description="Search, audit, and inspect Soil Health Cards generated across all active regions."
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-card border border-border p-4 rounded-xl shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by sample ID, farmer, or lab..."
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
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Reports Table */}
      {filteredReports.length === 0 ? (
        <EmptyState
          title="No reports matching criteria"
          description="Adjust your search filters or check registration logs."
          icon={FileText}
        />
      ) : (
        <Card className="shadow-xs border border-border">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sample ID</TableHead>
                    <TableHead>Farmer</TableHead>
                    <TableHead>Laboratory</TableHead>
                    <TableHead>Publish Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Index Score</TableHead>
                    <TableHead className="w-[100px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell className="font-semibold text-primary">
                        {report.sampleId}
                      </TableCell>
                      <TableCell>{report.farmer}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{report.lab}</TableCell>
                      <TableCell>{report.date}</TableCell>
                      <TableCell>
                        <StatusBadge>{report.status}</StatusBadge>
                      </TableCell>
                      <TableCell className="text-right font-bold">
                        {report.score !== null ? (
                          <span
                            className={
                              report.score >= 61 ? "text-primary" : "text-warning-foreground"
                            }
                          >
                            {report.score}/100
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {report.status === "Completed" ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            asChild
                            className="h-8 gap-1 text-primary"
                          >
                            {/* Reuse Farmer's report component by redirecting with the sampleId parameter */}
                            <Link to="/farmer/reports" search={{ sampleId: report.sampleId }}>
                              <Eye className="size-3.5" /> Inspect
                            </Link>
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground italic px-2">
                            Pending Lab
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
    </div>
  );
}
