import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { MapPinned, Search, Plus, SlidersHorizontal, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/soil/PageHeader";
import { EmptyState } from "@/components/soil/States";
import { toast } from "sonner";
import { farmerApi, type ApiField } from "@/lib/api";

export const Route = createFileRoute("/farmer/fields")({
  component: FarmerFields,
});

function FarmerFields() {
  const [fields, setFields] = useState<ApiField[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  // Form state
  const [formName, setFormName] = useState("");
  const [formArea, setFormArea] = useState(0);
  const [formCrop, setFormCrop] = useState("");
  const [formSoil, setFormSoil] = useState("");

  useEffect(() => {
    farmerApi
      .fields()
      .then(setFields)
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredFields = fields.filter((f) =>
    f.field_name.toLowerCase().includes(search.toLowerCase()) ||
    f.current_crop.toLowerCase().includes(search.toLowerCase()),
  );

  const resetForm = () => {
    setFormName(""); setFormArea(0); setFormCrop(""); setFormSoil("");
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || formArea <= 0 || !formCrop || !formSoil) {
      toast.error("Please fill in all fields with valid values.");
      return;
    }
    setIsAdding(true);
    try {
      const newField = await farmerApi.createField({
        field_name: formName,
        area_acres: formArea,
        current_crop: formCrop,
        soil_type: formSoil,
      });
      setFields([...fields, newField]);
      setIsAddOpen(false);
      resetForm();
      toast.success("Field added successfully.");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to add field.");
    } finally {
      setIsAdding(false);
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
        title="My Fields"
        description="Register and manage your farm plots and crop zones."
        actions={
          <Button onClick={() => { resetForm(); setIsAddOpen(true); }} className="flex items-center gap-1">
            <Plus className="size-4" /> Add Field
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-card border border-border p-4 rounded-xl shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search fields by name or crop..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {filteredFields.length === 0 ? (
        <EmptyState
          title="No fields found"
          description="Try modifying your search or add a new field."
          icon={MapPinned}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFields.map((field) => (
            <Card key={field.id} className="flex flex-col">
              <CardHeader className="pb-3 border-b border-border/40">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg">{field.field_name}</CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-0.5">
                      {field.soil_type}
                    </CardDescription>
                  </div>
                  <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-primary">
                    <MapPinned className="size-4.5" />
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3.5 pt-4 flex-1 text-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs text-muted-foreground block">Area size</span>
                    <span className="font-semibold text-base">{field.area_acres} Acres</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Primary Crop</span>
                    <span className="font-semibold text-base">{field.current_crop}</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Soil Type</span>
                    <span className="font-semibold text-base">{field.soil_type}</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Added on</span>
                    <span className="font-semibold text-base">{field.created_at.split("T")[0]}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Field Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleAdd}>
            <DialogHeader>
              <DialogTitle>Add Field</DialogTitle>
              <DialogDescription>
                Register a new plot to track its soil testing progress.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1">
                <Label htmlFor="add-name">Field Name</Label>
                <Input
                  id="add-name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Field D"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="add-area">Area (Acres)</Label>
                <Input
                  id="add-area"
                  type="number"
                  step="0.1"
                  value={formArea || ""}
                  onChange={(e) => setFormArea(parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 4.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="add-crop">Crop</Label>
                  <Input
                    id="add-crop"
                    value={formCrop}
                    onChange={(e) => setFormCrop(e.target.value)}
                    placeholder="e.g. Cotton"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="add-soil">Soil Type</Label>
                  <Input
                    id="add-soil"
                    value={formSoil}
                    onChange={(e) => setFormSoil(e.target.value)}
                    placeholder="e.g. Black Soil"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isAdding}>
                {isAdding && <Loader2 className="mr-1.5 size-4 animate-spin" />}
                Add Plot
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
