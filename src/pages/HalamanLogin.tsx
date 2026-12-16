
import { Navigate, useLocation, useNavigate } from "react-router";

import { useAuth } from "../components/auth/useAuth";
import { FormLogin } from "../components/auth/FormLogin";
import { ambilTujuan } from "../auth/tujuan";

export function HalamanLogin() {
  const { auth } = useAuth();
  const lokasi = useLocation();
  const navigate = useNavigate();

  if (auth.status === "masuk") {
    return <Navigate to={ambilTujuan(lokasi.state)} replace />;
  }

  if (auth.status === "memeriksa") {
    return (
      <main className="mx-auto w-full max-w-sm px-4 py-10">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Jurnal Magang
        </h1>
        <p role="status" className="mt-4 text-sm text-slate-600 dark:text-slate-300">
          Memeriksa sesi...
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-sm px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold text-slate-900 dark:text-slate-100">
        Jurnal Magang
      </h1>

      <FormLogin
        onBerhasil={() =>
          navigate(ambilTujuan(lokasi.state), { replace: true })
        }
      />
    </main>
  );
}
