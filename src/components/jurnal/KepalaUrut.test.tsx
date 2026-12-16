
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { KepalaUrut } from "./KepalaUrut";

describe("KepalaUrut", () => {
  it.each([
    {
      aktif: true,
      arah: "asc" as const,
      hasil: "ascending",
      keterangan: "ascending saat kolom aktif dan arah asc",
    },
    {
      aktif: true,
      arah: "desc" as const,
      hasil: "descending",
      keterangan: "descending saat kolom aktif dan arah desc",
    },
    {
      aktif: false,
      arah: "desc" as const,
      hasil: "none",
      keterangan: "none saat kolom tidak aktif",
    },
  ])("mengatur aria-sort: $keterangan", ({ aktif, arah, hasil }) => {
    render(
      <table>
        <thead>
          <tr>
            <KepalaUrut
              kolom="createdAt"
              sort={aktif ? "createdAt" : "statusReview"}
              arah={arah}
              onUrutkan={vi.fn()}
            >
              Tanggal
            </KepalaUrut>
          </tr>
        </thead>
      </table>,
    );

    expect(
      screen.getByRole("columnheader", { name: /tanggal/i }),
    ).toHaveAttribute("aria-sort", hasil);
  });

  it("memanggil onUrutkan dengan kolom yang dipilih", async () => {
    const user = userEvent.setup();
    const onUrutkan = vi.fn();

    render(
      <table>
        <thead>
          <tr>
            <KepalaUrut
              kolom="createdAt"
              sort="createdAt"
              arah="asc"
              onUrutkan={onUrutkan}
            >
              Tanggal
            </KepalaUrut>
          </tr>
        </thead>
      </table>,
    );

    await user.click(
      screen.getByRole("button", { name: /urutkan berdasarkan tanggal/i }),
    );

    expect(onUrutkan).toHaveBeenCalledTimes(1);
    expect(onUrutkan).toHaveBeenCalledWith("createdAt");
  });
});
