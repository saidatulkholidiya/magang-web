import { Link } from "react-router";
//import { UjiPerang } from "../UjiPerang";
//import { UjiDinamis } from "../UjiDinamis";

export function Halaman403() {
  return (
    <section>
      <h2>403: akses ditolak</h2>
      {/* <UjiPerang /> */}
      {/* <UjiDinamis /> */}
      <p>Kamu tidak punya hak untuk membuka halaman ini.</p>
      <Link to="/jurnal">Kembali ke jurnal</Link>
    </section>
  );
}