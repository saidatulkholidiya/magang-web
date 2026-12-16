
import {
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { delay, http } from "msw";
import { describe, expect, it } from "vitest";

import { UKURAN_HALAMAN } from "../lib/paramJurnal";
import {
  API,
  balasDaftar,
  balasError,
  buatJurnal,
  buatMeta,
} from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import { HalamanMentorJurnal } from "./HalamanMentorJurnal";

const RUTE = "/mentor/jurnal";

describe("HalamanMentorJurnal", () => {
  it("menampilkan data jurnal dari API", async () => {
    renderDenganProvider(<HalamanMentorJurnal />, {
      rute: RUTE,
    });

    const tabel = await screen.findByRole("table");

    expect(
      await within(tabel).findByText("Belajar Vitest"),
    ).toBeInTheDocument();
  });

  it("menampilkan keadaan memuat sebelum data diterima", async () => {
    renderDenganProvider(<HalamanMentorJurnal />, {
      rute: RUTE,
    });

    expect(screen.getByRole("status")).toHaveTextContent(
      /memuat daftar jurnal/i,
    );

    expect(await screen.findByRole("table")).toBeInTheDocument();
  });

  it("menampilkan error dan tombol coba lagi saat server gagal", async () => {
    server.use(
      http.get(`${API}/jurnal`, () => {
        return balasError(
          500,
          "Terjadi kesalahan pada server.",
        );
      }),
    );

    renderDenganProvider(<HalamanMentorJurnal />, {
      rute: RUTE,
    });

    expect(
      await screen.findByRole("button", {
        name: /coba lagi/i,
      }),
    ).toBeInTheDocument();
  });

  it("menampilkan keadaan kosong ketika hasil filter tidak ditemukan", async () => {
    server.use(
      http.get(`${API}/jurnal`, () => {
        return balasDaftar([]);
      }),
    );

    renderDenganProvider(<HalamanMentorJurnal />, {
      rute: `${RUTE}?status=belum`,
    });

    expect(
      await screen.findByText("Tidak ada jurnal yang cocok."),
    ).toBeInTheDocument();
  });

  it("menampilkan pesan ketika belum ada data dan tidak ada filter", async () => {
    server.use(
      http.get(`${API}/jurnal`, () => {
        return balasDaftar([]);
      }),
    );

    renderDenganProvider(<HalamanMentorJurnal />, {
      rute: RUTE,
    });

    expect(
      await screen.findByText("Belum ada jurnal yang tersedia."),
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Tidak ada jurnal yang cocok."),
    ).not.toBeInTheDocument();
  });

  it("tombol Hapus filter menghapus filter status", async () => {
    server.use(
      http.get(`${API}/jurnal`, () => {
        return balasDaftar([]);
      }),
    );

    const { user } = renderDenganProvider(
      <HalamanMentorJurnal />,
      {
        rute: `${RUTE}?status=belum`,
      },
    );

    const tombolHapus = await screen.findByRole("button", {
      name: /hapus filter/i,
    });

    await user.click(tombolHapus);

    await waitFor(() => {
      expect(
        screen.getByLabelText("Filter status"),
      ).toHaveValue("semua");
    });

    expect(
      await screen.findByText("Belum ada jurnal yang tersedia."),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: /hapus filter/i,
      }),
    ).not.toBeInTheDocument();
  });

  it("mengirim parameter URL ke API dengan nama parameter yang benar", async () => {
    const hasil: { url?: URL } = {};

    server.use(
      http.get(`${API}/jurnal`, ({ request }) => {
        hasil.url = new URL(request.url);

        return balasDaftar(
          [],
          buatMeta({
            page: 2,
            limit: UKURAN_HALAMAN,
            total: 2,
            totalPages: 2,
            hasNext: false,
            hasPrev: true,
          }),
        );
      }),
    );

    renderDenganProvider(<HalamanMentorJurnal />, {
      rute:
        `${RUTE}?status=sudah&sort=statusReview&arah=asc` +
        "&halaman=2&dari=2026-03-01&sampai=2026-03-31",
    });

    await waitFor(() => {
      expect(hasil.url).toBeDefined();
    });

    const parameter = hasil.url!.searchParams;

    expect(parameter.get("statusReview")).toBe("sudah");
    expect(parameter.get("sortBy")).toBe("statusReview");
    expect(parameter.get("order")).toBe("asc");
    expect(parameter.get("page")).toBe("2");
    expect(parameter.get("limit")).toBe(String(UKURAN_HALAMAN));
    expect(parameter.get("from")).toBe("2026-03-01");
    expect(parameter.get("to")).toBe("2026-03-31");
  });

  it("menolak parameter URL yang tidak valid sebelum dikirim ke API", async () => {
    const hasil: { url?: URL } = {};

    server.use(
      http.get(`${API}/jurnal`, ({ request }) => {
        hasil.url = new URL(request.url);
        return balasDaftar();
      }),
    );

    renderDenganProvider(<HalamanMentorJurnal />, {
      rute: `${RUTE}?sort=password&status=admin&halaman=-5`,
    });

    await waitFor(() => {
      expect(hasil.url).toBeDefined();
    });

    const parameter = hasil.url!.searchParams;

    expect(parameter.get("sortBy")).toBe("createdAt");
    expect(parameter.get("statusReview")).toBeNull();
    expect(parameter.get("page")).toBe("1");
  });

  it("menampilkan kegiatan yang sangat panjang tanpa memotong teksnya", async () => {
    const panjang = "Kegiatan ".repeat(25).trim();

    server.use(
      http.get(`${API}/jurnal`, () =>
        balasDaftar([
          buatJurnal({
            kegiatan: panjang,
          }),
        ]),
      ),
    );

    renderDenganProvider(<HalamanMentorJurnal />, {
      rute: RUTE,
    });

    const tabel = await screen.findByRole("table");

    expect(
      within(tabel).getByText(panjang),
    ).toBeInTheDocument();
  });

  it("tetap menampilkan keadaan memuat selama respons lambat, lalu data", async () => {
    server.use(
      http.get(`${API}/jurnal`, async () => {
        await delay(150);
        return balasDaftar([buatJurnal()]);
      }),
    );

    renderDenganProvider(<HalamanMentorJurnal />, {
      rute: RUTE,
    });

    expect(screen.getByRole("status")).toHaveTextContent(
      /memuat/i,
    );

    expect(
      await screen.findByRole("table"),
    ).toBeInTheDocument();

    expect(
      screen.queryByText(/memuat jurnal/i),
    ).not.toBeInTheDocument();
  });
});
