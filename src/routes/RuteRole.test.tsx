
import { render, screen } from "@testing-library/react";
import {
  MemoryRouter,
  Route,
  Routes,
} from "react-router";
import { describe, expect, it, vi } from "vitest";
import { RutePrivat } from "./RutePrivat";
import { RuteRole } from "./RuteRole";

const palsu = vi.hoisted(() => {
  const keadaan: { nilai: unknown } = { nilai: null };
  return keadaan;
});

vi.mock("../components/auth/useAuth", () => ({
  useAuth: () => palsu.nilai,
}));

function masukSebagai(role: "peserta" | "mentor") {
  palsu.nilai = {
    auth: {
      status: "masuk",
      pengguna: {
        id: 7,
        nama: "Uji",
        role,
      },
    },
  };
}

function renderMentor() {
  return render(
    <MemoryRouter initialEntries={["/mentor/jurnal"]}>
      <Routes>
        <Route
          path="/login"
          element={<p>Halaman Login</p>}
        />

        <Route
          path="/403"
          element={<p>Halaman 403</p>}
        />

        <Route element={<RutePrivat />}>
          <Route element={<RuteRole peran={["mentor"]} />}>
            <Route
              path="/mentor/jurnal"
              element={<p>Isi Panel Mentor</p>}
            />
          </Route>
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("akses ke /mentor/jurnal", () => {
  it("peserta yang membuka URL langsung diarahkan ke 403", () => {
    masukSebagai("peserta");

    renderMentor();

    expect(
      screen.getByText("Halaman 403"),
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Isi Panel Mentor"),
    ).not.toBeInTheDocument();
  });

  it("mentor melihat panel", () => {
    masukSebagai("mentor");

    renderMentor();

    expect(
      screen.getByText("Isi Panel Mentor"),
    ).toBeInTheDocument();
  });

  it("pengguna yang belum login diarahkan ke login, bukan ke 403", () => {
    palsu.nilai = {
      auth: { status: "keluar" },
    };

    renderMentor();

    expect(
      screen.getByText("Halaman Login"),
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Halaman 403"),
    ).not.toBeInTheDocument();
  });
});
