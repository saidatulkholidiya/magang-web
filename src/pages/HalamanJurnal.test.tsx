
import { screen } from "@testing-library/react";
import { http } from "msw";
import { describe, expect, it } from "vitest";

import {
  API,
  balasDaftar,
  balasError,
} from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import { HalamanJurnal } from "./HalamanJurnal";

describe("HalamanJurnal (peserta)", () => {
  it(
    "menampilkan jurnal milikku",
    async () => {
      renderDenganProvider(<HalamanJurnal />, {
        rute: "/jurnal",
      });

      expect(
        await screen.findByText("Belajar Vitest", {}, {
          timeout: 10000,
        }),
      ).toBeInTheDocument();
    },
    15000,
  );

  it(
    "menampilkan keadaan memuat lebih dulu",
    async () => {
      renderDenganProvider(<HalamanJurnal />, {
        rute: "/jurnal",
      });

      expect(screen.getByRole("status")).toHaveTextContent(
        /memuat jurnal/i,
      );

      expect(
        await screen.findByText("Belajar Vitest", {}, {
          timeout: 10000,
        }),
      ).toBeInTheDocument();
    },
    15000,
  );

  it(
    "menampilkan error, lalu pulih saat Coba lagi diklik",
    async () => {
      server.use(
        http.get(
          `${API}/me/jurnal`,
          () => balasError(500, "Terjadi kesalahan pada server."),
          { once: true },
        ),
      );

      const { user } = renderDenganProvider(
        <HalamanJurnal />,
        { rute: "/jurnal" },
      );

      const tombolCobaLagi = await screen.findByRole(
        "button",
        { name: /coba lagi/i },
        { timeout: 10000 },
      );

      await user.click(tombolCobaLagi);

      expect(
        await screen.findByText("Belajar Vitest", {}, {
          timeout: 10000,
        }),
      ).toBeInTheDocument();
    },
    20000,
  );

  it(
    "menampilkan ajakan menulis jurnal saat belum ada data",
    async () => {
      server.use(
        http.get(`${API}/me/jurnal`, () => balasDaftar([])),
      );

      renderDenganProvider(<HalamanJurnal />, {
        rute: "/jurnal",
      });

      expect(
        await screen.findByText("Belum ada jurnal", {}, {
          timeout: 10000,
        }),
      ).toBeInTheDocument();

      expect(
        screen.getByRole("link", {
          name: /tulis jurnal pertamamu/i,
        }),
      ).toHaveAttribute("href", "/jurnal/baru");
    },
    15000,
  );

  it(
    "menampilkan pesan khusus untuk halaman di luar jangkauan",
    async () => {
      server.use(
        http.get(`${API}/me/jurnal`, () => balasDaftar([])),
      );

      renderDenganProvider(<HalamanJurnal />, {
        rute: "/jurnal?halaman=99",
      });

      expect(
        await screen.findByText("Halaman 99 tidak ada.", {}, {
          timeout: 10000,
        }),
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", {
          name: /ke halaman 1/i,
        }),
      ).toBeInTheDocument();
    },
    15000,
  );
});
