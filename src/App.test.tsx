
import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";

import App from "./App";

const palsu = vi.hoisted(() => ({
  nilai: null as unknown,
}));

vi.mock("./components/auth/useAuth", () => ({
  useAuth: () => palsu.nilai,
}));

// AppShell dibuat sederhana agar pengujian fokus pada susunan rute.
vi.mock("./components/layout/AppShell", () => ({
  AppShell: ({ children }: { children: ReactNode }) => (
    <>{children}</>
  ),
}));

// Halaman dibuat tiruan agar tidak memanggil API sungguhan.
vi.mock("./pages/HalamanLampiran", () => ({
  HalamanLampiran: () => <p>Halaman Lampiran</p>,
}));

vi.mock("./pages/Halaman403", () => ({
  Halaman403: () => <p>Halaman 403</p>,
}));

vi.mock("./pages/Halaman404", () => ({
  Halaman404: () => <p>Halaman 404</p>,
}));

vi.mock("./pages/HalamanDetailJurnal", () => ({
  HalamanDetailJurnal: () => <p>Halaman Detail Jurnal</p>,
}));

vi.mock("./pages/HalamanJurnal", () => ({
  HalamanJurnal: () => <p>Halaman Jurnal</p>,
}));

vi.mock("./pages/HalamanJurnalBaru", () => ({
  HalamanJurnalBaru: () => <p>Halaman Jurnal Baru</p>,
}));

vi.mock("./pages/HalamanLogin", () => ({
  HalamanLogin: () => <p>Halaman Login</p>,
}));

vi.mock("./pages/HalamanMentorJurnal", () => ({
  HalamanMentorJurnal: () => <p>Halaman Panel Mentor</p>,
}));

vi.mock("./pages/HalamanProfil", () => ({
  HalamanProfil: () => <p>Halaman Profil</p>,
}));

function masukSebagai(role: "peserta" | "mentor") {
  palsu.nilai = {
    auth: {
      status: "masuk",
      pengguna: {
        id: 7,
        nama: "Peserta Uji",
        role,
      },
    },
  };
}

function renderApp(rute = "/") {
  return render(
    <MemoryRouter initialEntries={[rute]}>
      <App />
    </MemoryRouter>,
  );
}

describe("konfigurasi rute App", () => {
  it("mengarahkan halaman utama ke jurnal setelah login", () => {
    masukSebagai("peserta");

    renderApp("/");

    expect(
      screen.getByText("Halaman Jurnal"),
    ).toBeInTheDocument();
  });

  it("menampilkan halaman login", () => {
    palsu.nilai = {
      auth: { status: "keluar" },
    };

    renderApp("/login");

    expect(
      screen.getByText("Halaman Login"),
    ).toBeInTheDocument();
  });

  it("mengarahkan pengguna yang belum login ke halaman login", () => {
    palsu.nilai = {
      auth: { status: "keluar" },
    };

    renderApp("/jurnal");

    expect(
      screen.getByText("Halaman Login"),
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Halaman Jurnal"),
    ).not.toBeInTheDocument();
  });

  it("mengarahkan peserta yang membuka panel mentor ke halaman 403", () => {
    masukSebagai("peserta");

    renderApp("/mentor/jurnal");

    expect(
      screen.getByText("Halaman 403"),
    ).toBeInTheDocument();
  });

  it("menampilkan panel jurnal untuk mentor", () => {
    masukSebagai("mentor");

    renderApp("/mentor/jurnal");

    expect(
      screen.getByText("Halaman Panel Mentor"),
    ).toBeInTheDocument();
  });

  it("menampilkan halaman 404 untuk alamat yang tidak dikenal", () => {
    palsu.nilai = {
      auth: { status: "keluar" },
    };

    renderApp("/alamat-tidak-ada");

    expect(
      screen.getByText("Halaman 404"),
    ).toBeInTheDocument();
  });
});
