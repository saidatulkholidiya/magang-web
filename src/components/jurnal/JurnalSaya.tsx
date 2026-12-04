
import { useQueryClient } from "@tanstack/react-query";
import { buatJurnal } from "../../api/jurnal";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import type { JurnalBaru } from "../../api/types";
import { useJurnalSaya } from "../../hooks/useJurnalSaya";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import DaftarJurnal from "./DaftarJurnal";
import { FormJurnal } from "./FormJurnal";

// Hapus dan review belum terhubung ke API
function tidakMelakukanApaApa() {
  // sengaja kosong
}

interface JurnalSayaProps {
  halaman: number;
  onGantiHalaman: (halaman: number) => void;
}

export function JurnalSaya({ halaman, onGantiHalaman }: JurnalSayaProps) {
  const queryClient = useQueryClient();
  const query = useJurnalSaya(halaman);

  async function tambah(data: JurnalBaru): Promise<void> {
    await buatJurnal(data);
    onGantiHalaman(1);

    await queryClient.invalidateQueries({
      queryKey: ["jurnal"],
    });
  }

  function isiDaftar() {
    switch (query.status) {
      case "pending":
        return <p role="status">Memuat jurnal...</p>;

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
        const { daftar } = query.data;

         const meta = query.data.meta ?? {
            page: halaman,
            totalPages: halaman,
            hasNext: false,
            hasPrev: false,
        };

        if (daftar.length === 0) {
          if (halaman > 1) {
            return (
              <div>
                <p>Halaman {halaman} tidak ada.</p>
                <Button ukuran="sm" onClick={() => onGantiHalaman(1)}>
                  Ke halaman 1
                </Button>
              </div>
            );
          }

          return <p>Belum ada jurnal. Tulis jurnal pertamamu!</p>;
        }

        return (
          <>
            {query.isFetching && (
              <p role="status">Memperbarui...</p>
            )}

            <DaftarJurnal
              jurnal={daftar}
              role="peserta"
              pesanKosong="Belum ada jurnal."
              onHapus={tidakMelakukanApaApa}
              onUbahReview={tidakMelakukanApaApa}
            />

            <nav aria-label="Halaman">
              <Button
                ukuran="sm"
                variant="secondary"
                disabled={!meta.hasPrev}
                onClick={() => onGantiHalaman(halaman - 1)}
              >
                Sebelumnya
              </Button>

              <span>
                {" "}Halaman {meta.page} dari {meta.totalPages}{" "}
              </span>

              <Button
                ukuran="sm"
                variant="secondary"
                disabled={!meta.hasNext}
                onClick={() => onGantiHalaman(halaman + 1)}
              >
                Berikutnya
              </Button>
            </nav>
          </>
        );
      }
    }
  }

  return (
    <section>
      <FormJurnal onTambah={tambah} />
      {isiDaftar()}
    </section>
  );
}
