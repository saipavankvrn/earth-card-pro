import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AppShell } from "@/components/soil/AppShell";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <AppShell role="admin">
      <Outlet />
    </AppShell>
  );
}
