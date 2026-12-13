
import { useId, useState, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router";

import { cn } from "../../utils/cn";
import { useAuth } from "../auth/useAuth";
import { Button } from "../ui/Button";

export function AppShell({ children }: { children: ReactNode }) {
  const [terbuka, setTerbuka] = useState(false);
  const idMenu = useId();
  const navigate = useNavigate();
  const { auth, keluar } = useAuth();

  async function handleKeluar() {
    try {
      await keluar();
    } catch {
      // Status lokal tetap dihapus oleh fungsi keluar.
    }

    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:outline-2 focus:outline-brand"
      >
        Lompat ke konten
      </a>

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-4 px-4 py-3">
          <span className="shrink-0 font-semibold text-brand">
            Jurnal Magang
          </span>

          <button
            type="button"
            className="rounded p-2 text-slate-700 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:hidden"
            aria-expanded={terbuka}
            aria-controls={idMenu}
            onClick={() => setTerbuka((sebelumnya) => !sebelumnya)}
          >
            <span className="sr-only">
              {terbuka ? "Tutup menu" : "Buka menu"}
            </span>
            <span aria-hidden="true">
              {terbuka ? "✕" : "☰"}
            </span>
          </button>

          <nav
            id={idMenu}
            aria-label="Utama"
            className={cn(
              "w-full flex-col gap-1 pt-3 md:flex md:w-auto md:flex-row md:items-center md:gap-4 md:pt-0",
              terbuka ? "flex" : "hidden",
            )}
          >
            <NavLink
              to="/jurnal"
              onClick={() => setTerbuka(false)}
              className={({ isActive }) =>
                cn(
                  "rounded px-3 py-2 text-sm hover:bg-brand-50",
                  isActive && "font-semibold text-brand",
                )
              }
            >
              Jurnal
            </NavLink>

            <NavLink
              to="/profil"
              onClick={() => setTerbuka(false)}
              className={({ isActive }) =>
                cn(
                  "rounded px-3 py-2 text-sm hover:bg-brand-50",
                  isActive && "font-semibold text-brand",
                )
              }
            >
              Profil
            </NavLink>

            {auth.status === "masuk" &&
              auth.pengguna.role === "mentor" && (
                <NavLink
                  to="/mentor/jurnal"
                  onClick={() => setTerbuka(false)}
                  className={({ isActive }) =>
                    cn(
                      "rounded px-3 py-2 text-sm hover:bg-brand-50",
                      isActive && "font-semibold text-brand",
                    )
                  }
                >
                  Panel Mentor
                </NavLink>
              )}

            {auth.status === "masuk" && (
              <span className="px-3 py-2 text-sm text-slate-600">
                {auth.pengguna.nama}
              </span>
            )}

            <Button
              variant="secondary"
              ukuran="sm"
              className="self-start md:self-auto"
              onClick={handleKeluar}
            >
              Keluar
            </Button>
          </nav>
        </div>
      </header>

      <main
        id="konten"
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl px-4 py-6"
      >
        {children}
      </main>
    </div>
  );
}
