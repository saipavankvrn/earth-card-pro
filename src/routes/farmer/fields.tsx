import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPinned, Search, Plus, Edit2, Trash2, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { fields as initialFields, Field } from "@/lib/mock-data";

export const Route = createFileRoute("/farmer/fields")({
  component: FarmerFields,
});

function FarmerFields() {
  const [fields, setFields] = useState<Field[]>(initialFields);
  const [search, setSearch] = useState("");
  const [filterCrop, setFilterCrop] = useState("all");

  // Dialog states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedField, setSelectedField] = useState<Field | null>(null);

  // Form states
  const [formName, setFormName] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [formArea, setFormArea] = useState(0);
  const [formCrop, setFormCrop] = useState("");
  const [formSoil, setFormSoil] = useState("");

  const filteredFields = fields.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.location.toLowerCase().includes(search.toLowerCase());
    const matchesCrop = filterCrop === "all" || f.crop.toLowerCase() === filterCrop.toLowerCase();
    return matchesSearch && matchesCrop;
  });

  const crops = ["all", ...Array.from(new Set(fields.map((f) => f.crop.toLowerCase())))];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formLocation || formArea <= 0 || !formCrop || !formSoil) {
      toast.error("Please fill in all fields with valid values.");
      return;
    }
    const newField: Field = {
      id: `fld-${Math.random().toString(36).substr(2, 4)}`,
      name: formName,
      location: formLocation,
      area: formArea,
      crop: formCrop,
      soilType: formSoil,
      score: 70, // Default mock score
      lastTest: "New Field",
    };
    setFields([...fields, newField]);
    setIsAddOpen(false);
    resetForm();
    toast.success("Field added successfully.");
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedField) return;
    if (!formName || !formLocation || formArea <= 0 || !formCrop || !formSoil) {
      toast.error("Please fill in all fields with valid values.");
      return;
    }
    const updated = fields.map((f) =>
      f.id === selectedField.id
        ? {
            ...f,
            name: formName,
            location: formLocation,
            area: formArea,
            crop: formCrop,
            soilType: formSoil,
          }
        : f,
    );
    setFields(updated);
    setIsEditOpen(false);
    resetForm();
    toast.success("Field updated successfully.");
  };

  const handleDelete = () => {
    if (!selectedField) return;
    setFields(fields.filter((f) => f.id !== selectedField.id));
    setIsDeleteOpen(false);
    setSelectedField(null);
    toast.success("Field deleted successfully.");
  };

  const openEdit = (field: Field) => {
    setSelectedField(field);
    setFormName(field.name);
    setFormLocation(field.location);
    setFormArea(field.area);
    setFormCrop(field.crop);
    setFormSoil(field.soilType);
    setIsEditOpen(true);
  };

  const openDelete = (field: Field) => {
    setSelectedField(field);
    setIsDeleteOpen(true);
  };

  const resetForm = () => {
    setFormName("");
    setFormLocation("");
    setFormArea(0);
    setFormCrop("");
    setFormSoil("");
    setSelectedField(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Fields"
        description="Register and manage your farm plots and crop zones."
        actions={
          <Button
            onClick={() => {
              resetForm();
              setIsAddOpen(true);
            }}
            className="flex items-center gap-1"
          >
            <Plus className="size-4" /> Add Field
          </Button>
        }
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-card border border-border p-4 rounded-xl shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search fields by name or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-muted-foreground shrink-0" />
          <Label htmlFor="crop-filter" className="text-sm font-medium shrink-0">
            Filter by Crop:
          </Label>
          <select
            id="crop-filter"
            value={filterCrop}
            onChange={(e) => setFilterCrop(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
          >
            {crops.map((c) => (
              <option key={c} value={c}>
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Fields List */}
      {filteredFields.length === 0 ? (
        <EmptyState
          title="No fields found"
          description="Try modifying your search or filter criteria, or add a new field."
          icon={MapPinned}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFields.map((field) => (
            <Card key={field.id} className="flex flex-col">
              <CardHeader className="pb-3 border-b border-border/40">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg">{field.name}</CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-0.5">
                      {field.location}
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
                    <span className="font-semibold text-base">{field.area} Acres</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Primary Crop</span>
                    <span className="font-semibold text-base">{field.crop}</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Soil Type</span>
                    <span className="font-semibold text-base">{field.soilType}</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Soil Index</span>
                    <span className="font-bold text-base text-primary">{field.score}/100</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end gap-2 border-t border-border/40 bg-accent/5 py-3.5 px-4 rounded-b-xl">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openEdit(field)}
                  className="h-8 gap-1.5 text-muted-foreground hover:text-foreground"
                >
                  <Edit2 className="size-3.5" /> Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openDelete(field)}
                  className="h-8 gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" /> Delete
                </Button>
              </CardFooter>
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
                <Label htmlFor="add-location">Location / Village</Label>
                <Input
                  id="add-location"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  placeholder="e.g. Nellore, AP"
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
              <Button type="submit">Add Plot</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Field Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleEdit}>
            <DialogHeader>
              <DialogTitle>Edit Field</DialogTitle>
              <DialogDescription>
                Modify parameters for your registered crop plot.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1">
                <Label htmlFor="edit-name">Field Name</Label>
                <Input
                  id="edit-name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="edit-location">Location</Label>
                <Input
                  id="edit-location"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="edit-area">Area (Acres)</Label>
                <Input
                  id="edit-area"
                  type="number"
                  step="0.1"
                  value={formArea || ""}
                  onChange={(e) => setFormArea(parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="edit-crop">Crop</Label>
                  <Input
                    id="edit-crop"
                    value={formCrop}
                    onChange={(e) => setFormCrop(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit-soil">Soil Type</Label>
                  <Input
                    id="edit-soil"
                    value={formSoil}
                    onChange={(e) => setFormSoil(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsEditOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Field Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="sm:max-w-[380px]">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              Delete Field
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{selectedField?.name}</strong>? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Confirm Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
