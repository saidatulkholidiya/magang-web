
import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useAuth } from "../components/auth/useAuth";
import {
  API,
  balasError,
  balasSukses,
  buatJurnal as buatDataJurnal,
  buatPeserta,
} from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import { HalamanDetailJurnal } from "./HalamanDetailJurnal";

vi.mock("../components/auth/useAuth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("../components/jurnal/AksiReviewDetail", () => ({
  AksiReviewDetail: () => <p>Form review mentor</p>,
}));

function renderHalamanDetail(rute: string) {
  return renderDenganProvider(
    <Routes>
      <Route
        path="/jurnal/:id"
        element={<HalamanDetailJurnal />}
      />
    </Routes>,
    { rute },
  );
}

describe("HalamanDetailJurnal", () => {
  beforeEach(() => {
    vi.mocked(useAuth).mockReturnValue({
      auth: { status: "keluar" },
    } as ReturnType<typeof useAuth>);

    server.use(
      http.get(`${API}/jurnal/:id`, () =>
        HttpResponse.json(balasSukses(buatDataJurnal())),
      ),
    );
  });

  it("menampilkan halaman 404 jika ID jurnal tidak valid", () => {
    renderHalamanDetail("/jurnal/abc");

    expect(
      screen.queryByText("Memuat jurnal..."),
    ).not.toBeInTheDocument();
  });

  it("menampilkan keadaan memuat", () => {
    renderHalamanDetail("/jurnal/1");

    expect(screen.getByRole("status")).toHaveTextContent(
      "Memuat jurnal...",
    );
  });

  it("menampilkan detail jurnal setelah berhasil dimuat", async () => {
    renderHalamanDetail("/jurnal/1");

    expect(
      await screen.findByText("Belajar Vitest"),
    ).toBeInTheDocument();
  });

  it("menampilkan pesan jika jurnal tidak ditemukan", async () => {
    server.use(
  http.get(`${API}/jurnal/:id`, () =>
    balasError(404, "NOT_FOUND", "Jurnal tidak ditemukan."),
  ),
);

    renderHalamanDetail("/jurnal/1");

    expect(
      await screen.findByText("Jurnal tidak ditemukan."),
    ).toBeInTheDocument();
  });

  it("menampilkan pesan jika pengguna tidak berhak membuka jurnal", async () => {
server.use(
  http.get(`${API}/jurnal/:id`, () =>
    balasError(403, "FORBIDDEN", "Akses ditolak."),
  ),
);

    renderHalamanDetail("/jurnal/1");

    expect(
      await screen.findByText(
        "Kamu tidak berhak membuka jurnal ini.",
      ),
    ).toBeInTheDocument();
  });

  it("menampilkan tombol coba lagi ketika terjadi kesalahan server", async () => {
    server.use(
      http.get(`${API}/jurnal/:id`, () =>
        HttpResponse.json(
          balasError(500, "INTERNAL_ERROR", "Terjadi kesalahan."),
          { status: 500 },
        ),
      ),
    );

    renderHalamanDetail("/jurnal/1");

    expect(
      await screen.findByRole("button", { name: /coba lagi/i }),
    ).toBeInTheDocument();
  });

  it("mencoba mengambil detail jurnal kembali setelah tombol coba lagi diklik", async () => {
    let jumlahPermintaan = 0;

    server.use(
      http.get(`${API}/jurnal/:id`, () => {
        jumlahPermintaan += 1;

        if (jumlahPermintaan === 1) {
          return HttpResponse.json(
            balasError(500, "INTERNAL_ERROR", "Terjadi kesalahan."),
            { status: 500 },
          );
        }

        return HttpResponse.json(
          balasSukses(buatDataJurnal()),
        );
      }),
    );

    const { user } = renderHalamanDetail("/jurnal/1");

    const tombol = await screen.findByRole("button", {
      name: /coba lagi/i,
    });

    await user.click(tombol);

    expect(
      await screen.findByText("Belajar Vitest"),
    ).toBeInTheDocument();

    expect(jumlahPermintaan).toBe(2);
  });

  it("menampilkan informasi tambahan jurnal jika tersedia", async () => {
    server.use(
      http.get(`${API}/jurnal/:id`, () =>
        HttpResponse.json(
          balasSukses(
            buatDataJurnal({
              hambatan: "Kesulitan memahami testing",
              catatanMentor: "Pelajari kembali materi testing",
              linkCommit:
                "https://github.com/contoh/repo/commit/abc123",
            }),
          ),
        ),
      ),
    );

    renderHalamanDetail("/jurnal/1");

    expect(
      await screen.findByText("Belajar Vitest"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Kesulitan memahami testing"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Pelajari kembali materi testing"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: "Lihat commit" }),
    ).toHaveAttribute(
      "href",
      "https://github.com/contoh/repo/commit/abc123",
    );
  });

  it("menampilkan komponen review untuk mentor", async () => {
    vi.mocked(useAuth).mockReturnValue({
      auth: {
        status: "masuk",
        pengguna: buatPeserta({ role: "mentor" }),
      },
    } as ReturnType<typeof useAuth>);

    renderHalamanDetail("/jurnal/1");

    expect(
      await screen.findByText("Belajar Vitest"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Form review mentor"),
    ).toBeInTheDocument();
  });
});
