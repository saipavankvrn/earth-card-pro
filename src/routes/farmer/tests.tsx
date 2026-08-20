import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { FlaskConical, Search, ArrowUpRight, Eye } from "lucide-react";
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
import { soilTests as initialSoilTests } from "@/lib/mock-data";

export const Route = createFileRoute("/farmer/tests")({
  component: FarmerTests,
});

function FarmerTests() {
  const [search, setSearch] = useState("");

  const filteredTests = initialSoilTests.filter(
    (t) =>
      t.sampleId.toLowerCase().includes(search.toLowerCase()) ||
      t.fieldName.toLowerCase().includes(search.toLowerCase()) ||
      t.laboratory.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Soil Tests"
        description="Monitor status updates for submitted soil samples and review completed analytical indices."
      />

      {/* Filter and Search Bar */}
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

      {/* Tests Table */}
      {filteredTests.length === 0 ? (
        <EmptyState
          title="No soil tests found"
          description="Try modifying your search criteria or register a new sample."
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
                  {filteredTests.map((test) => (
                    <TableRow key={test.id}>
                      <TableCell className="font-semibold text-primary">{test.sampleId}</TableCell>
                      <TableCell>{test.fieldName}</TableCell>
                      <TableCell>{test.collectionDate}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{test.laboratory}</TableCell>
                      <TableCell>
                        <StatusBadge>{test.status}</StatusBadge>
                      </TableCell>
                      <TableCell className="text-right font-bold">
                        {test.score !== null ? (
                          <span
                            className={
                              test.score >= 61 ? "text-primary" : "text-warning-foreground"
                            }
                          >
                            {test.score}/100
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {test.status === "Completed" ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            asChild
                            className="h-8 gap-1 text-primary"
                          >
                            <Link to="/farmer/reports" search={{ sampleId: test.sampleId }}>
                              <Eye className="size-3.5" /> View Card
                            </Link>
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground italic px-2">
                            Processing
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
