import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AppShell } from "@/components/soil/AppShell";

export const Route = createFileRoute("/farmer")({
  component: FarmerLayout,
});

function FarmerLayout() {
  return (
    <AppShell role="farmer">
      <Outlet />
    </AppShell>
  );
}
