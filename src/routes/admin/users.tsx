import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Users, Search, Ban, CheckCircle, ShieldAlert } from "lucide-react";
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
import { users as initialUsers } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/users")({
  component: AdminUsers,
});

interface UserItem {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  created: string;
}

function AdminUsers() {
  const [users, setUsers] = useState<UserItem[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole =
      filterRole === "all" || u.role.toLowerCase().includes(filterRole.toLowerCase());
    return matchesSearch && matchesRole;
  });

  const toggleStatus = (id: string) => {
    const updated = users.map((u) => {
      if (u.id === id) {
        const nextStatus = u.status === "Active" ? "Disabled" : "Active";
        toast.info(`Account status for ${u.name} updated to ${nextStatus}`);
        return { ...u, status: nextStatus };
      }
      return u;
    });
    setUsers(updated);
  };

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
            <option value="technician">Lab Technician</option>
            <option value="administrator">Administrator</option>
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
                      <TableCell className="font-semibold">{u.name}</TableCell>
                      <TableCell className="text-muted-foreground">{u.email}</TableCell>
                      <TableCell className="font-medium text-primary">{u.role}</TableCell>
                      <TableCell>{u.created}</TableCell>
                      <TableCell>
                        <StatusBadge>{u.status}</StatusBadge>
                      </TableCell>
                      <TableCell className="text-right">
                        {u.role !== "Administrator" ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleStatus(u.id)}
                            className={
                              u.status === "Active"
                                ? "text-destructive hover:bg-destructive/10"
                                : "text-success hover:bg-success/10"
                            }
                          >
                            {u.status === "Active" ? (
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
                          <span className="text-xs text-muted-foreground italic px-2">
                            Protected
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
