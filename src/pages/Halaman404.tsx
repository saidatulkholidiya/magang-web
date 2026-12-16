
import { Link } from "react-router";
import { Button } from "../components/ui/Button";

export function Halaman404() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
        404: Halaman tidak ditemukan
      </h1>

      <p className="mt-2 text-slate-700 dark:text-slate-300">
        Alamat yang kamu buka tidak ada.
      </p>

      <div className="mt-4">
        <Link to="/jurnal" className="inline-block">
          <Button variant="secondary" ukuran="sm">
            ← Kembali ke daftar jurnal
          </Button>
        </Link>
      </div>
    </main>
  );
}
