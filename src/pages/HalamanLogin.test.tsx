
import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import {
  API,
  balasError,
  balasSukses,
  buatPeserta,
} from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import { HalamanLogin } from "./HalamanLogin";

function renderLogin() {
  return renderDenganProvider(
    <Routes>
      <Route path="/login" element={<HalamanLogin />} />
      <Route path="/jurnal" element={<p>Halaman Jurnal</p>} />
    </Routes>,
    { rute: "/login", denganAuth: true },
  );
}

async function masukDengan(
  user: UserEvent,
  email: string,
  password: string,
) {
  await user.type(await screen.findByLabelText(/email/i), email);
  await user.type(screen.getByLabelText(/password/i), password);
  await user.click(screen.getByRole("button", { name: /^login$/i }));
}

describe("HalamanLogin", () => {
  it("menampilkan pesan validasi saat server menjawab 422", async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        HttpResponse.json(
          {
            sukses: false,
            error: {
              kode: "VALIDATION_ERROR",
              pesan: "Validasi gagal",
              detail: [
                {
                  field: "email",
                  pesan: "Format email tidak valid",
                },
              ],
            },
            requestId: "req-tes",
          },
          { status: 422 },
        ),
      ),
    );

    const { user } = renderLogin();
    await masukDengan(user, "bukan-email", "rahasia123");

    expect(
      await screen.findByText(
        "Data yang dikirim belum valid. Periksa kembali isianmu.",
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Format email tidak valid"),
    ).toBeInTheDocument();
  });

  it("menampilkan pesan kredensial salah saat server menjawab 401", async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        balasError(401, "UNAUTHORIZED", "Kredensial salah"),
      ),
    );

    const { user } = renderLogin();
    await masukDengan(user, "peserta@contoh.id", "salahsalah");

    expect(
      await screen.findByText("Email atau password salah."),
    ).toBeInTheDocument();
  });

  it("menampilkan pesan ramah saat terlalu banyak percobaan (429)", async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        balasError(
          429,
          "RATE_LIMITED",
          "Terlalu banyak permintaan",
        ),
      ),
    );

    const { user } = renderLogin();
    await masukDengan(user, "peserta@contoh.id", "rahasia123");

    expect(
      await screen.findByText(
        "Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.",
      ),
    ).toBeInTheDocument();
  });

  it("menampilkan pesan saat jaringan terputus", async () => {
    server.use(
      http.post(`${API}/auth/login`, () => HttpResponse.error()),
    );

    const { user } = renderLogin();
    await masukDengan(user, "peserta@contoh.id", "rahasia123");

    expect(
      await screen.findByText(
        "Tidak dapat terhubung ke server. Periksa koneksi internetmu lalu coba lagi.",
      ),
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/email/i)).toHaveValue(
      "peserta@contoh.id",
    );
  });

  it("berpindah ke halaman jurnal setelah login berhasil", async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        HttpResponse.json(
          balasSukses(
            {
              accessToken: "token-palsu",
              peserta: buatPeserta(),
            },
            "Login berhasil",
          ),
        ),
      ),
    );

    const { user } = renderLogin();
    await masukDengan(user, "peserta@contoh.id", "rahasia123");

    expect(
      await screen.findByText("Halaman Jurnal"),
    ).toBeInTheDocument();
  });

  it("menonaktifkan tombol selama permintaan login berjalan", async () => {
    server.use(
      http.post(`${API}/auth/login`, async () => {
        await delay(150);

        return HttpResponse.json(
          balasSukses({
            accessToken: "token-palsu",
            peserta: buatPeserta(),
          }),
        );
      }),
    );

    const { user } = renderLogin();
    await masukDengan(user, "peserta@contoh.id", "rahasia123");

    expect(
      screen.getByRole("button", { name: /masuk/i }),
    ).toBeDisabled();

    expect(
      await screen.findByText("Halaman Jurnal"),
    ).toBeInTheDocument();
  });

  it("langsung dialihkan ke jurnal jika sesi masih berlaku", async () => {
    server.use(
      http.post(`${API}/auth/refresh`, () =>
        HttpResponse.json(
          balasSukses({ accessToken: "token-awal" }),
        ),
      ),
    );

    renderLogin();

    expect(
      await screen.findByText("Halaman Jurnal"),
    ).toBeInTheDocument();

    expect(
      screen.queryByLabelText(/email/i),
    ).not.toBeInTheDocument();
  });
});
