import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Users, Search, Ban, CheckCircle, ShieldAlert, Loader2 } from "lucide-react";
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
import { adminApi, type AdminUser } from "@/lib/api";

export const Route = createFileRoute("/admin/users")({
  component: AdminUsers,
});

function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");

  useEffect(() => {
    adminApi
      .users()
      .then(setUsers)
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.full_name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = filterRole === "all" || u.role.toLowerCase() === filterRole;
    return matchesSearch && matchesRole;
  });

  const toggleStatus = async (u: AdminUser) => {
    const nextActive = !u.is_active;
    try {
      const updated = await adminApi.toggleUserStatus(u.id, nextActive);
      setUsers((prev) =>
        prev.map((user) =>
          user.id === u.id
            ? { ...user, is_active: nextActive, status: nextActive ? "Active" : "Disabled" }
            : user,
        ),
      );
      toast.info(`Account for ${u.full_name} ${nextActive ? "enabled" : "disabled"}.`);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to update user status.");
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
        title="User Management"
        description="Verify system registrations, review access levels, and enable or disable user accounts."
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-card border border-border p-4 rounded-xl shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search users by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <ShieldAlert className="size-4 text-muted-foreground shrink-0" />
          <Label htmlFor="role-filter" className="text-sm font-medium shrink-0">
            Filter by Role:
          </Label>
          <select
            id="role-filter"
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
          >
            <option value="all">All Roles</option>
            <option value="farmer">Farmer</option>
            <option value="lab">Lab Technician</option>
            <option value="admin">Administrator</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      {filteredUsers.length === 0 ? (
        <EmptyState
          title="No users found"
          description="Adjust your search filters or wait for new system registrations."
          icon={Users}
        />
      ) : (
        <Card className="shadow-xs border border-border">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Email Address</TableHead>
                    <TableHead>System Role</TableHead>
                    <TableHead>Created Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[120px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell className="font-semibold">{u.full_name}</TableCell>
                      <TableCell className="text-muted-foreground">{u.email}</TableCell>
                      <TableCell className="font-medium text-primary capitalize">{u.role}</TableCell>
                      <TableCell>{u.created?.split("T")[0] ?? "—"}</TableCell>
                      <TableCell>
                        <StatusBadge>{u.is_active ? "Active" : "Disabled"}</StatusBadge>
                      </TableCell>
                      <TableCell className="text-right">
                        {u.role !== "admin" ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleStatus(u)}
                            className={
                              u.is_active
                                ? "text-destructive hover:bg-destructive/10"
                                : "text-success hover:bg-success/10"
                            }
                          >
                            {u.is_active ? (
                              <>
                                <Ban className="size-3.5 mr-1" /> Disable
                              </>
                            ) : (
                              <>
                                <CheckCircle className="size-3.5 mr-1" /> Enable
                              </>
                            )}
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground italic px-2">Protected</span>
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
