import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Sprout, ShieldAlert, CheckCircle, Info, Filter } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/soil/PageHeader";
import { EmptyState } from "@/components/soil/States";
import {
  recommendations as initialRecommendations,
  RECOMMENDATION_DISCLAIMER,
} from "@/lib/mock-data";

export const Route = createFileRoute("/farmer/recommendations")({
  component: FarmerRecommendations,
});

function FarmerRecommendations() {
  const [filterSeverity, setFilterSeverity] = useState("all");

  const filteredRecs = initialRecommendations.filter(
    (r) => filterSeverity === "all" || r.severity.toLowerCase() === filterSeverity.toLowerCase(),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fertilizer & Soil Recommendations"
        description="Actionable interventions generated based on chemical anomalies and crop needs."
      />

      {/* Advisory Disclaimer Notice */}
      <Alert className="border-warning/30 bg-warning/5 text-warning-foreground">
        <ShieldAlert className="size-4.5" stroke="var(--warning-foreground)" />
        <AlertTitle className="font-bold text-sm">Official Advisory Disclaimer</AlertTitle>
        <AlertDescription className="text-xs mt-1 leading-relaxed">
          {RECOMMENDATION_DISCLAIMER}
        </AlertDescription>
      </Alert>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center bg-card border border-border p-4 rounded-xl shadow-xs">
        <div className="flex items-center gap-2">
          <Filter className="size-4 text-muted-foreground shrink-0" />
          <Label htmlFor="severity-filter" className="text-sm font-medium shrink-0">
            Filter by Severity:
          </Label>
          <select
            id="severity-filter"
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
          >
            <option value="all">All Recommendations</option>
            <option value="high">High Severity</option>
            <option value="medium">Medium Severity</option>
            <option value="low">Low Severity</option>
          </select>
        </div>
      </div>

      {/* Recommendations Cards Grid */}
      {filteredRecs.length === 0 ? (
        <EmptyState
          title="No recommendations found"
          description="Your soil reports do not contain recommendations for the selected severity level."
          icon={CheckCircle}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {filteredRecs.map((rec) => {
            const severityColor =
              rec.severity === "High"
                ? "border-destructive/25 bg-destructive/5 text-destructive"
                : rec.severity === "Medium"
                  ? "border-warning/30 bg-warning/5 text-warning-foreground"
                  : "border-success/20 bg-success/5 text-success";

            return (
              <Card key={rec.id} className="flex flex-col border border-border/80 shadow-xs">
                <CardHeader className="pb-3 border-b border-border/40">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-base font-bold">
                        {rec.parameter} Intervention
                      </CardTitle>
                      <CardDescription className="text-xs mt-0.5">{rec.condition}</CardDescription>
                    </div>
                    <span
                      className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${severityColor}`}
                    >
                      {rec.severity}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 flex-1 space-y-3.5 text-sm">
                  <div>
                    <span className="text-xs text-muted-foreground font-bold block mb-1">
                      Diagnostic Reason
                    </span>
                    <p className="text-foreground leading-relaxed">{rec.reason}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground font-bold block mb-1">
                      Action Recommendation
                    </span>
                    <p className="text-foreground font-medium leading-relaxed flex items-start gap-1.5">
                      <Sprout className="size-4 shrink-0 text-primary mt-0.5" />
                      {rec.recommendation}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
