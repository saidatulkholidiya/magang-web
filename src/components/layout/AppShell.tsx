import { useId, useState, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router";

import { cn } from "../../utils/cn";
import { useAuth } from "../auth/useAuth";
import { Button } from "../ui/Button";
import { PilihTema } from "./PilihTema";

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

  const kelasNavigasi = ({ isActive }: { isActive: boolean }) =>
    cn(
      "rounded px-3 py-2 text-sm hover:bg-brand-50 dark:hover:bg-slate-700",
      isActive && "font-semibold text-brand dark:text-blue-400",
    );

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:outline-2 focus:outline-brand dark:focus:bg-slate-800 dark:focus:text-white"
      >
        Lompat ke konten
      </a>

      <header className="border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-4 px-4 py-3">
          <span className="shrink-0 font-semibold text-brand dark:text-blue-400">
            Jurnal Magang
          </span>

          <div className="flex items-center gap-3">
            <PilihTema />

            <button
              type="button"
              className="rounded p-2 text-slate-700 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand dark:text-slate-200 dark:hover:bg-slate-700 md:hidden"
              aria-expanded={terbuka}
              aria-controls={idMenu}
              aria-label={terbuka ? "Tutup menu" : "Buka menu"}
              onClick={() => setTerbuka((sebelumnya) => !sebelumnya)}
            >
              <span aria-hidden="true">
                {terbuka ? "×" : "☰"}
              </span>
            </button>
          </div>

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
              className={kelasNavigasi}
            >
              Jurnal
            </NavLink>

            <NavLink
              to="/profil"
              onClick={() => setTerbuka(false)}
              className={kelasNavigasi}
            >
              Profil
            </NavLink>

            {auth.status === "masuk" &&
              auth.pengguna.role === "mentor" && (
                <NavLink
                  to="/mentor/jurnal"
                  onClick={() => setTerbuka(false)}
                  className={kelasNavigasi}
                >
                  Panel Mentor
                </NavLink>
              )}

            {auth.status === "masuk" && (
              <span className="px-3 py-2 text-sm text-slate-600 dark:text-slate-300">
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
