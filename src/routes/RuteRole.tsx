
import { Navigate, Outlet } from "react-router";
import { useAuth } from "../components/auth/useAuth";
import type { Peserta } from "../api/types";

type Peran = Peserta["role"];

interface RuteRoleProps {
  peran: readonly Peran[];
}

export function RuteRole({ peran }: RuteRoleProps) {
  const { auth } = useAuth();

  // RutePrivat sudah memastikan status "masuk";
  // pengecekan ini untuk TypeScript dan kehati-hatian.
  if (auth.status !== "masuk") return null;

  if (!peran.includes(auth.pengguna.role)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
