
import { Outlet } from "react-router";
import { AppShell } from "./AppShell";

export function LayoutAplikasi() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
