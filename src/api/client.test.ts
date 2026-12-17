
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  API,
  balasError,
  balasSukses,
} from "../test/handlers";
import { server } from "../test/server";
import {
  request,
  setAccessToken,
  setSesiBerakhirHandler,
} from "./client";
import { ApiError } from "./errors";

function pasangJurnalBerToken() {
  const hitung = { jumlah: 0 };

  server.use(
    http.get(`${API}/jurnal`, ({ request: permintaan }) => {
      hitung.jumlah += 1;

      return permintaan.headers.get("Authorization") ===
        "Bearer token-baru"
        ? HttpResponse.json(balasSukses([]))
        : balasError(
            401,
            "TOKEN_EXPIRED",
            "Token kedaluwarsa",
          );
    }),
  );

  return hitung;
}

function pasangRefreshBerhasil() {
  const hitung = { jumlah: 0 };

  server.use(
    http.post(`${API}/auth/refresh`, () => {
      hitung.jumlah += 1;

      return HttpResponse.json(
        balasSukses(
          { accessToken: "token-baru" },
          "Token diperbarui",
        ),
      );
    }),
  );

  return hitung;
}

beforeEach(() => {
  setAccessToken("token-lama");
  setSesiBerakhirHandler(null);
});

describe("request: penyegaran token otomatis", () => {
  it("memperbarui token lalu mengulang permintaan saat TOKEN_EXPIRED", async () => {
    pasangJurnalBerToken();
    const refresh = pasangRefreshBerhasil();

    const hasil = await request("GET", "/jurnal");

    expect(hasil).toMatchObject({ sukses: true });
    expect(refresh.jumlah).toBe(1);
  });

  it("hanya satu pemanggilan refresh untuk beberapa permintaan serentak", async () => {
    pasangJurnalBerToken();
    const refresh = pasangRefreshBerhasil();

    await Promise.all([
      request("GET", "/jurnal"),
      request("GET", "/jurnal"),
      request("GET", "/jurnal"),
    ]);

    expect(refresh.jumlah).toBe(1);
  });

  it("UNAUTHORIZED biasa tidak memicu refresh", async () => {
    server.use(
      http.get(`${API}/jurnal`, () =>
        balasError(401, "UNAUTHORIZED", "Token hilang"),
      ),
    );

    const refresh = pasangRefreshBerhasil();

    await expect(
      request("GET", "/jurnal"),
    ).rejects.toBeInstanceOf(ApiError);

    expect(refresh.jumlah).toBe(0);
  });

  it("mengulang permintaan tepat satu kali", async () => {
    const jurnal = { jumlah: 0 };

    server.use(
      http.get(`${API}/jurnal`, () => {
        jurnal.jumlah += 1;

        return balasError(
          401,
          "TOKEN_EXPIRED",
          "Token kedaluwarsa",
        );
      }),
    );

    pasangRefreshBerhasil();

    await expect(
      request("GET", "/jurnal"),
    ).rejects.toBeInstanceOf(ApiError);

    expect(jurnal.jumlah).toBe(2);
  });

  it("memberi tahu handler sesi berakhir saat refresh ditolak 401", async () => {
    pasangJurnalBerToken();

    server.use(
      http.post(`${API}/auth/refresh`, () =>
        balasError(401, "UNAUTHORIZED", "Sesi habis"),
      ),
    );

    const handler = vi.fn();
    setSesiBerakhirHandler(handler);

    await expect(
      request("GET", "/jurnal"),
    ).rejects.toMatchObject({ status: 401 });

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("jaringan putus saat refresh bukan berarti sesi berakhir", async () => {
    pasangJurnalBerToken();

    server.use(
      http.post(`${API}/auth/refresh`, () => HttpResponse.error()),
    );

    const handler = vi.fn();
    setSesiBerakhirHandler(handler);

    await expect(
      request("GET", "/jurnal"),
    ).rejects.toBeInstanceOf(ApiError);

    expect(handler).not.toHaveBeenCalled();
  });
});
