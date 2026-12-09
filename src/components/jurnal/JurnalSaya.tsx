
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import type { JurnalBaru } from "../../api/types";
import {
  jurnalSayaOptions,
  useBuatJurnal,
  useJurnalSaya,
} from "../../hooks/jurnal";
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
  const navigate = useNavigate();
  const query = useJurnalSaya(halaman);
  const buat = useBuatJurnal();

  // Prefetch halaman berikutnya
  const adaBerikutnya =
    !query.isPlaceholderData && query.data?.meta?.hasNext;

  useEffect(() => {
    if (adaBerikutnya) {
      void queryClient.prefetchQuery(jurnalSayaOptions(halaman + 1));
    }
  }, [adaBerikutnya, halaman, queryClient]);

  async function tambah(data: JurnalBaru): Promise<void> {
    await buat.mutateAsync(data, {
      onSuccess: () => navigate("/jurnal"),
    });
  }

  function isiDaftar() {
    if (query.isPending && !query.data) {
      return <p role="status">Memuat jurnal...</p>;
    }

    if (query.isError) {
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

        <div
          aria-busy={query.isPlaceholderData}
          style={{ opacity: query.isPlaceholderData ? 0.6 : 1 }}
        >
          <DaftarJurnal
            jurnal={daftar}
            role="peserta"
            pesanKosong="Belum ada jurnal."
            onHapus={tidakMelakukanApaApa}
            onUbahReview={tidakMelakukanApaApa}
          />
        </div>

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
            disabled={!meta.hasNext || query.isPlaceholderData}
            onClick={() => onGantiHalaman(halaman + 1)}
          >
            Berikutnya
          </Button>
        </nav>
      </>
    );
  }

  return (
    <section>
      <FormJurnal
        onTambah={tambah}
        sedangMenyimpan={buat.isPending}
      />

      {buat.isError && (
        <Alert tipe="bahaya">
          <p>{pesanUntukPengguna(buat.error)}</p>
        </Alert>
      )}

      {isiDaftar()}
    </section>
  );
}
