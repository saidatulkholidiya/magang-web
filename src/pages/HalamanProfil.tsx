
import { kodeLaporan, pesanUntukPengguna } from "../api/pesan";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { useProfil } from "../hooks/profil";

export function HalamanProfil() {
  const query = useProfil();

  switch (query.status) {
    case "pending":
      return <p role="status">Memuat profil...</p>;

    case "error": {
      const laporan = kodeLaporan(query.error);

      return (
        <Alert tipe="bahaya">
          <p>{pesanUntukPengguna(query.error)}</p>
          {laporan !== null && <p>{laporan}</p>}
          <Button ukuran="sm" onClick={() => void query.refetch()}>
            Coba lagi
          </Button>
        </Alert>
      );
    }

    case "success": {
      const p = query.data;

      return (
        <section>
          <h2>Profil</h2>
          <dl>
            <dt>Nama</dt>
            <dd>{p.nama}</dd>

            <dt>Sekolah</dt>
            <dd>{p.sekolah}</dd>

            <dt>Email</dt>
            <dd>{p.email}</dd>

            <dt>Fase</dt>
            <dd>{p.fase}</dd>

            <dt>Peran</dt>
            <dd>{p.role}</dd>

            <dt>Telepon</dt>
            <dd>{p.telepon ?? "-"}</dd>
          </dl>
        </section>
      );
    }
  }
}
