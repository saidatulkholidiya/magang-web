
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import StatusBadge from "./StatusBadge";

describe("StatusBadge", () => {
  it.each([
    ["belum", "Belum direview"],
    ["sudah", "Sudah direview"],
  ] as const)(
    "status %s ditampilkan dengan teks %s",
    (status, teks) => {
      render(<StatusBadge status={status} />);

      expect(screen.getByText(teks)).toBeInTheDocument();
    },
  );

  it("dua status tampil dengan teks yang berbeda", () => {
    const { rerender } = render(
      <StatusBadge status="belum" />,
    );

    const teksBelum = screen.getByText(/direview/i).textContent;

    rerender(<StatusBadge status="sudah" />);

    const teksSudah = screen.getByText(/direview/i).textContent;

    expect(teksBelum).not.toBe(teksSudah);
  });
});
