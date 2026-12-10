import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import { jurnalSayaOptions, useJurnalSaya } from "../../hooks/jurnal";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import DaftarJurnal from "./DaftarJurnal";
//import { LencanaJurnal } from "./LencanaJurnal";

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

  // Prefetch halaman berikutnya
  const adaBerikutnya =
    !query.isPlaceholderData && query.data?.meta?.hasNext;

  useEffect(() => {
    if (adaBerikutnya) {
      void queryClient.prefetchQuery(jurnalSayaOptions(halaman + 1));
    }
  }, [adaBerikutnya, halaman, queryClient]);

  function isiDaftar() {
    if (query.isPending && !query.data) {
      return (
        <p role="status">
          {query.fetchStatus === "paused"
            ? "Menunggu koneksi..."
            : "Memuat jurnal..."}
        </p>
      );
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

      return (
        <p>
          Belum ada jurnal.{" "}
          <Link to="/jurnal/baru">Tulis jurnal pertamamu!</Link>
        </p>
      );
    }

    return (
      <>
        {query.fetchStatus === "paused" && (
          <p role="status">Menunggu koneksi...</p>
        )}

        {query.isFetching && query.fetchStatus !== "paused" && (
          <p role="status">Memperbarui...</p>
        )}

        <div
          aria-busy={query.isPlaceholderData}
          style={{ opacity: query.isPlaceholderData ? 0.6 : 1 }}
        >
          {/* <LencanaJurnal halaman={halaman} /> */}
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

  return <section>{isiDaftar()}</section>;
}
