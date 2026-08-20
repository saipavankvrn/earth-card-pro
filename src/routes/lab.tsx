import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AppShell } from "@/components/soil/AppShell";

export const Route = createFileRoute("/lab")({
  component: LabLayout,
});

function LabLayout() {
  return (
    <AppShell role="lab">
      <Outlet />
    </AppShell>
  );
}
