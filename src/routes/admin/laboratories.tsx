import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Building2, Search, Plus, Phone, MapPin } from "lucide-react";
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
import { laboratories as initialLaboratories } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/laboratories")({
  component: AdminLaboratories,
});

interface LabItem {
  id: string;
  name: string;
  location: string;
  contact: string;
  tests: number;
  status: string;
}

function AdminLaboratories() {
  const [labs, setLabs] = useState<LabItem[]>(initialLaboratories);
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Form states
  const [formName, setFormName] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [formContact, setFormContact] = useState("");

  const filteredLabs = labs.filter(
    (l) =>
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.location.toLowerCase().includes(search.toLowerCase()),
  );

  const handleAddLab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formLocation || !formContact) {
      toast.error("Please fill in all laboratory registration fields.");
      return;
    }
    const newLab: LabItem = {
      id: `l-${Math.random().toString(36).substr(2, 4)}`,
      name: formName,
      location: formLocation,
      contact: formContact,
      tests: 0,
      status: "Active",
    };
    setLabs([...labs, newLab]);
    setIsAddOpen(false);
    resetForm();
    toast.success("Laboratory testing center registered successfully.");
  };

  const resetForm = () => {
    setFormName("");
    setFormLocation("");
    setFormContact("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Testing Laboratories"
        description="Oversee partner facilities, view analytical quotas, and register new analysis sites."
        actions={
          <Button onClick={() => setIsAddOpen(true)} className="flex items-center gap-1">
            <Plus className="size-4" /> Add Laboratory
          </Button>
        }
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-card border border-border p-4 rounded-xl shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search laboratories by name or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Labs Table */}
      {filteredLabs.length === 0 ? (
        <EmptyState
          title="No laboratories found"
          description="Adjust your search criteria or register a new facility."
          icon={Building2}
        />
      ) : (
        <Card className="shadow-xs border border-border">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Facility Name</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Contact Phone</TableHead>
                    <TableHead className="text-center">Tests Dispatched</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLabs.map((l) => (
                    <TableRow key={l.id}>
                      <TableCell className="font-semibold text-primary">{l.name}</TableCell>
                      <TableCell className="flex items-center gap-1.5 pt-4 text-muted-foreground">
                        <MapPin className="size-3.5" /> {l.location}
                      </TableCell>
                      <TableCell className="font-mono text-xs">{l.contact}</TableCell>
                      <TableCell className="text-center font-semibold">{l.tests}</TableCell>
                      <TableCell>
                        <StatusBadge>{l.status}</StatusBadge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Lab Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <form onSubmit={handleAddLab}>
            <DialogHeader>
              <DialogTitle>Register Laboratory</DialogTitle>
              <DialogDescription>
                Input official contact details for new testing facilities.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1">
                <Label htmlFor="lab-name">Facility Name</Label>
                <Input
                  id="lab-name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Nellore Ag Science Center"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="lab-location">Location / Address</Label>
                <Input
                  id="lab-location"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  placeholder="e.g. Kovur, AP"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="lab-contact">Contact Phone</Label>
                <Input
                  id="lab-contact"
                  value={formContact}
                  onChange={(e) => setFormContact(e.target.value)}
                  placeholder="e.g. +91 91111 22222"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Register Center</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
