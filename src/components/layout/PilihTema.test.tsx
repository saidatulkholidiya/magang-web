
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PilihTema } from "./PilihTema";

describe("PilihTema", () => {
  it("memilih Gelap memasang kelas dark, memilih Terang melepasnya", async () => {
    const user = userEvent.setup();

    render(<PilihTema />);

    const pilihan = screen.getByLabelText("Tema tampilan");

    await user.selectOptions(pilihan, "gelap");

    expect(document.documentElement).toHaveClass("dark");
    expect(pilihan).toHaveValue("gelap");

    await user.selectOptions(pilihan, "terang");

    expect(document.documentElement).not.toHaveClass("dark");
    expect(pilihan).toHaveValue("terang");
  });

  it("memulihkan pilihan yang tersimpan saat dirender", () => {
    localStorage.setItem("tema", JSON.stringify("gelap"));

    render(<PilihTema />);

    expect(screen.getByLabelText("Tema tampilan")).toHaveValue("gelap");
    expect(document.documentElement).toHaveClass("dark");
  });

  it("mengabaikan nilai tersimpan yang tidak sah", () => {
    localStorage.setItem("tema", JSON.stringify("ungu"));

    render(<PilihTema />);

    expect(screen.getByLabelText("Tema tampilan")).toHaveValue("sistem");
  });

  it("mengikuti sistem gelap ketika pilihan Ikuti sistem digunakan", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        matches: true,
        media: "(prefers-color-scheme: dark)",
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );

    render(<PilihTema />);

    expect(screen.getByLabelText("Tema tampilan")).toHaveValue("sistem");
    expect(document.documentElement).toHaveClass("dark");
  });
});
