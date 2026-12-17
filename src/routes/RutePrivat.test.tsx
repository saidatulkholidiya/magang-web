
import { render, screen } from "@testing-library/react";
import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
} from "react-router";
import { describe, expect, it, vi } from "vitest";
import { keApiError } from "../api/errors";
import { RutePrivat } from "./RutePrivat";

const palsu = vi.hoisted(() => {
  const keadaan: { nilai: unknown } = { nilai: null };
  return keadaan;
});

vi.mock("../components/auth/useAuth", () => ({
  useAuth: () => palsu.nilai,
}));

function HalamanLoginPalsu() {
  const lokasi = useLocation();

  return (
    <p>
      Halaman Login {JSON.stringify(lokasi.state)}
    </p>
  );
}

function renderRute(awal = "/jurnal") {
  return render(
    <MemoryRouter initialEntries={[awal]}>
      <Routes>
        <Route
          path="/login"
          element={<HalamanLoginPalsu />}
        />

        <Route element={<RutePrivat />}>
          <Route
            path="/jurnal"
            element={<p>Isi Jurnal</p>}
          />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("RutePrivat", () => {
  it("mengarahkan ke login saat belum masuk", () => {
    palsu.nilai = {
      auth: { status: "keluar" },
    };

    renderRute();

    expect(
      screen.getByText(/halaman login/i),
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Isi Jurnal"),
    ).not.toBeInTheDocument();
  });

  it("mengingat halaman tujuan untuk kembali setelah login", () => {
    palsu.nilai = {
      auth: { status: "keluar" },
    };

    renderRute("/jurnal?halaman=2");

    expect(
      screen.getByText(/halaman login/i),
    ).toHaveTextContent("/jurnal?halaman=2");
  });

  it("menampilkan isi saat sudah masuk", () => {
    palsu.nilai = {
      auth: {
        status: "masuk",
        pengguna: {
          id: 7,
          nama: "Peserta Uji",
          role: "peserta",
        },
      },
    };

    renderRute();

    expect(
      screen.getByText("Isi Jurnal"),
    ).toBeInTheDocument();
  });

  it("tidak mengarahkan ke login selagi status masuk masih diperiksa", () => {
    palsu.nilai = {
      auth: { status: "memeriksa" },
    };

    renderRute();

    expect(
      screen.getByRole("status"),
    ).toHaveTextContent(/memeriksa sesi/i);

    expect(
      screen.queryByText(/halaman login/i),
    ).not.toBeInTheDocument();
  });

  it("menampilkan tombol Muat ulang saat pemeriksaan sesi gagal", () => {
    palsu.nilai = {
      auth: {
        status: "galat",
        error: keApiError(new Error("Failed to fetch")),
      },
    };

    renderRute();

    expect(
      screen.getByRole("button", { name: /muat ulang/i }),
    ).toBeInTheDocument();

    expect(
      screen.queryByText(/halaman login/i),
    ).not.toBeInTheDocument();
  });
});
