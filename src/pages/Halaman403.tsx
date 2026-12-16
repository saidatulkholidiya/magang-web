
import { Link } from "react-router";

export function Halaman403() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
        403: akses ditolak
      </h1>

      <p className="mt-2 text-slate-700 dark:text-slate-300">
        Kamu tidak punya hak untuk membuka halaman ini.
      </p>

      <Link
        to="/jurnal"
        className="mt-4 inline-block text-brand underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand dark:text-blue-400"
      >
        Kembali ke jurnal
      </Link>
    </main>
  );
}
