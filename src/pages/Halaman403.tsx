import { Link } from "react-router";

export function Halaman403() {
  return (
    <section>
      <h2>403: akses ditolak</h2>
      <p>Kamu tidak punya hak untuk membuka halaman ini.</p>
      <Link to="/jurnal">Kembali ke jurnal</Link>
    </section>
  );
}