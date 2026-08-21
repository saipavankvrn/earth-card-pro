import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { FlaskConical, Search, Eye, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/soil/PageHeader";
import { StatusBadge } from "@/components/soil/StatusBadge";
import { EmptyState } from "@/components/soil/States";
import { farmerApi, type ApiSample } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/farmer/tests")({
  component: FarmerTests,
});

function FarmerTests() {
  const [tests, setTests] = useState<ApiSample[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    farmerApi
      .tests()
      .then(setTests)
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredTests = tests.filter(
    (t) =>
      t.sample_code.toLowerCase().includes(search.toLowerCase()) ||
      t.field_name.toLowerCase().includes(search.toLowerCase()) ||
      t.laboratory_name.toLowerCase().includes(search.toLowerCase()),
  );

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
        title="Soil Tests"
        description="Monitor status updates for submitted soil samples and review completed analytical indices."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-card border border-border p-4 rounded-xl shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by sample ID, field name, or laboratory..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {filteredTests.length === 0 ? (
        <EmptyState
          title="No soil tests found"
          description="Try modifying your search criteria."
          icon={FlaskConical}
        />
      ) : (
        <Card className="shadow-xs border border-border">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sample ID</TableHead>
                    <TableHead>Field Plot</TableHead>
                    <TableHead>Collection Date</TableHead>
                    <TableHead>Laboratory</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Health Score</TableHead>
                    <TableHead className="w-[100px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTests.map((test) => {
                    const isCompleted = test.status === "completed";
                    const score = test.report?.overall_health_score ?? null;
                    return (
                      <TableRow key={test.id}>
                        <TableCell className="font-semibold text-primary">{test.sample_code}</TableCell>
                        <TableCell>{test.field_name}</TableCell>
                        <TableCell>{test.collection_date}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{test.laboratory_name}</TableCell>
                        <TableCell>
                          <StatusBadge>
                            {test.status === "completed"
                              ? "Completed"
                              : test.status === "testing"
                                ? "Processing"
                                : "Pending"}
                          </StatusBadge>
                        </TableCell>
                        <TableCell className="text-right font-bold">
                          {score !== null ? (
                            <span className={score >= 61 ? "text-primary" : "text-warning-foreground"}>
                              {score}/100
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {isCompleted && test.report ? (
                            <Button variant="ghost" size="sm" asChild className="h-8 gap-1 text-primary">
                              <Link to="/farmer/reports" search={{ reportId: String(test.report.id) }}>
                                <Eye className="size-3.5" /> View Card
                              </Link>
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground italic px-2">Processing</span>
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
