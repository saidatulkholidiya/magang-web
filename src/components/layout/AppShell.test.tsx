
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  MemoryRouter,
  Route,
  Routes,
} from "react-router";
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { AppShell } from "./AppShell";

const { mockAuth } = vi.hoisted(() => ({
  mockAuth: {
    auth: {
      status: "masuk" as "masuk" | "keluar",
      pengguna: {
        id: "1",
        nama: "Rina",
        role: "peserta" as "peserta" | "mentor",
      },
    },
    keluar: vi.fn(),
  },
}));

vi.mock("../auth/useAuth", () => ({
  useAuth: () => mockAuth,
}));

function aturAuth(role: "peserta" | "mentor") {
  mockAuth.auth = {
    status: "masuk",
    pengguna: {
      id: "1",
      nama: "Rina",
      role,
    },
  };
}

function renderShell() {
  return render(
    <MemoryRouter initialEntries={["/jurnal"]}>
      <Routes>
        <Route
          path="/login"
          element={<p>Halaman login</p>}
        />

        <Route
          path="*"
          element={
            <AppShell>
              <p>Isi halaman</p>
            </AppShell>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("AppShell", () => {
  beforeEach(() => {
    aturAuth("peserta");
    mockAuth.keluar.mockReset();
    mockAuth.keluar.mockResolvedValue(undefined);
  });

  it("menampilkan menu mobile dalam keadaan tertutup dan bisa dibuka serta ditutup", async () => {
    const user = userEvent.setup();

    renderShell();

    const tombolMenu = screen.getByRole("button", {
      name: "Buka menu",
    });

    expect(tombolMenu).toHaveAttribute("aria-expanded", "false");

    await user.click(tombolMenu);

    expect(
      screen.getByRole("button", { name: "Tutup menu" }),
    ).toHaveAttribute("aria-expanded", "true");

    await user.click(
      screen.getByRole("button", { name: "Tutup menu" }),
    );

    expect(
      screen.getByRole("button", { name: "Buka menu" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("menutup menu setelah pengguna memilih Profil", async () => {
    const user = userEvent.setup();

    renderShell();

    await user.click(
      screen.getByRole("button", { name: "Buka menu" }),
    );

    expect(
      screen.getByRole("button", { name: "Tutup menu" }),
    ).toHaveAttribute("aria-expanded", "true");

    await user.click(
      screen.getByRole("link", { name: "Profil" }),
    );

    expect(
      screen.getByRole("button", { name: "Buka menu" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("menyediakan tautan lompat ke konten utama", () => {
    renderShell();

    expect(
      screen.getByRole("link", { name: "Lompat ke konten" }),
    ).toHaveAttribute("href", "#konten");

    expect(
      screen.getByRole("main"),
    ).toHaveAttribute("id", "konten");
  });

  it("tidak menampilkan Panel Mentor untuk peserta", () => {
    aturAuth("peserta");

    renderShell();

    expect(
      screen.queryByRole("link", { name: "Panel Mentor" }),
    ).not.toBeInTheDocument();
  });

  it("menampilkan Panel Mentor untuk mentor", () => {
    aturAuth("mentor");

    renderShell();

    expect(
      screen.getByRole("link", { name: "Panel Mentor" }),
    ).toBeInTheDocument();
  });

  it("menampilkan nama pengguna yang sedang masuk", () => {
    renderShell();

    expect(screen.getByText("Rina")).toBeInTheDocument();
  });

  it("menjalankan fungsi keluar dan mengarahkan pengguna ke halaman login", async () => {
    const user = userEvent.setup();

    renderShell();

    await user.click(
      screen.getByRole("button", { name: "Keluar" }),
    );

    expect(mockAuth.keluar).toHaveBeenCalledTimes(1);

    expect(
      await screen.findByText("Halaman login"),
    ).toBeInTheDocument();
  });
});
