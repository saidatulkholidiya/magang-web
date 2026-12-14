import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import {
  jurnalSayaOptions,
  useHapusJurnal,
  useJurnalSaya,
} from "../../hooks/jurnal";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { KartuSkeleton } from "../ui/KartuSkeleton";
import { KeadaanKosong } from "../ui/KeadaanKosong";
import DaftarJurnal from "./DaftarJurnal";

interface JurnalSayaProps {
  halaman: number;
  onGantiHalaman: (halaman: number) => void;
}

export function JurnalSaya({
  halaman,
  onGantiHalaman,
}: JurnalSayaProps) {
  const queryClient = useQueryClient();
  const query = useJurnalSaya(halaman);
  const hapus = useHapusJurnal();

  // Prefetch halaman berikutnya
  const adaBerikutnya =
    !query.isPlaceholderData && query.data?.meta?.hasNext;

  useEffect(() => {
    if (adaBerikutnya) {
      void queryClient.prefetchQuery(
        jurnalSayaOptions(halaman + 1),
      );
    }
  }, [adaBerikutnya, halaman, queryClient]);

  function isiDaftar() {
    if (query.isPending && !query.data) {
      return (
        <div>
          <p role="status" className="sr-only">
            {query.fetchStatus === "paused"
              ? "Menunggu koneksi..."
              : "Memuat jurnal..."}
          </p>

          {query.fetchStatus === "paused" && (
            <p className="mb-3 text-sm text-slate-600">
              Menunggu koneksi...
            </p>
          )}

          <KartuSkeleton jumlah={5} />
        </div>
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
          <KeadaanKosong judul={`Halaman ${halaman} tidak ada.`}>
            <Button ukuran="sm" onClick={() => onGantiHalaman(1)}>
              Ke halaman 1
            </Button>
          </KeadaanKosong>
        );
      }

      return (
        <KeadaanKosong judul="Belum ada jurnal">
          <Link
            to="/jurnal/baru"
            className="font-medium text-brand hover:underline"
          >
            Tulis jurnal pertamamu!
          </Link>
        </KeadaanKosong>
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
          <DaftarJurnal
            jurnal={daftar}
            role="peserta"
            pesanKosong="Belum ada jurnal."
            onHapus={(id) => hapus.mutate(id)}
            onUbahReview={() => undefined}
          />
        </div>

        <nav
          aria-label="Halaman"
          className="mt-4 flex flex-wrap items-center gap-3"
        >
          <Button
            ukuran="sm"
            variant="secondary"
            disabled={!meta.hasPrev}
            onClick={() => onGantiHalaman(halaman - 1)}
          >
            Sebelumnya
          </Button>

          <span>
            Halaman {meta.page} dari {meta.totalPages}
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
      {hapus.isError && (
        <Alert tipe="bahaya">
          <p>{pesanUntukPengguna(hapus.error)}</p>
          {kodeLaporan(hapus.error) !== null && (
            <p>{kodeLaporan(hapus.error)}</p>
          )}
        </Alert>
      )}

      {isiDaftar()}
    </section>
  );
}