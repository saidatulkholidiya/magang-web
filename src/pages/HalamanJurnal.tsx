import { useSearchParams } from "react-router";
import { JurnalSaya } from "../components/jurnal/JurnalSaya";
import { bacaAngkaPositif } from "../utils/url";

// Eksperimen Soal 5: Deduplikasi request
// Digunakan untuk membuktikan bahwa dua komponen dengan queryKey
// yang sama hanya menghasilkan satu request.

// import { useJurnalSaya } from "../hooks/useJurnalSaya";

// function LencanaJumlah() {
//   const query = useJurnalSaya(1);
//   return <p>SEMENTARA: {query.data?.meta.total ?? "..."} jurnal</p>;
// }

export function HalamanJurnal() {
  console.log("SEMENTARA render HalamanJurnal");
  const [params, setParams] = useSearchParams();

  // Baca ?halaman=N, kalau tidak valid (misal "abc") jadikan 1
  const halaman = bacaAngkaPositif(params.get("halaman")) ?? 1;

  function gantiHalaman(baru: number) {
    setParams({ halaman: String(baru) });
  }

  return (
    <section>
      <h2>Jurnal saya</h2>

      {/* Eksperimen Soal 5: LencanaJumlah */}
      {/* <LencanaJumlah /> */}

      <JurnalSaya halaman={halaman} onGantiHalaman={gantiHalaman} />
    </section>
  );
}
