
import { describe, expect, it } from "vitest";
import {
  UKURAN_HALAMAN,
  bacaParamJurnal,
  keFilterApi,
  ubahParam,
} from "./paramJurnal";

const baca = (query: string) =>
  bacaParamJurnal(new URLSearchParams(query));

describe("bacaParamJurnal", () => {
  it("memakai nilai bawaan saat URL kosong", () => {
    expect(baca("")).toEqual({
      halaman: 1,
      sort: "createdAt",
      arah: "desc",
      status: undefined,
      dari: undefined,
      sampai: undefined,
    });
  });

  it("menerima halaman yang valid", () => {
    expect(baca("halaman=3").halaman).toBe(3);
  });

  it.each(["-5", "abc", "2.5", "0", "", "1e3"])(
    "halaman=%s jatuh ke 1",
    (nilai) => {
      expect(baca(`halaman=${nilai}`).halaman).toBe(1);
    },
  );

  it("menerima halaman dengan nol di depan", () => {
    expect(baca("halaman=007").halaman).toBe(7);
  });

  it("menerima kolom urut dan arah yang sah", () => {
    const hasil = baca("sort=statusReview&arah=asc");

    expect(hasil.sort).toBe("statusReview");
    expect(hasil.arah).toBe("asc");
  });

  it("menolak kolom urut di luar whitelist", () => {
    expect(baca("sort=password").sort).toBe("createdAt");
  });

  it("menolak arah di luar whitelist", () => {
    expect(baca("arah=sideways").arah).toBe("desc");
  });

  it("menolak status di luar whitelist", () => {
    expect(baca("status=admin").status).toBeUndefined();
  });

  it.each(["belum", "sudah"] as const)(
    "menerima status yang sah: %s",
    (nilai) => {
      expect(baca(`status=${nilai}`).status).toBe(nilai);
    },
  );

  it("menolak status dengan huruf kapital", () => {
    expect(baca("status=BELUM").status).toBeUndefined();
  });

  it("parameter ganda: yang pertama dipakai", () => {
    expect(baca("status=belum&status=sudah").status).toBe("belum");
  });

  it.each([
    "2026-02-31",
    "2026-02-29",
    "bukan-tanggal",
    "2026-13-01",
  ])("tanggal tidak nyata %s ditolak", (nilai) => {
    expect(baca(`dari=${nilai}`).dari).toBeUndefined();
  });

  it.each(["2026-03-01", "2028-02-29"])(
    "tanggal nyata %s diterima",
    (nilai) => {
      expect(baca(`dari=${nilai}`).dari).toBe(nilai);
    },
  );

  it("rentang terbalik: batas akhir diabaikan", () => {
    const hasil = baca("dari=2026-03-31&sampai=2026-03-01");

    expect(hasil.dari).toBe("2026-03-31");
    expect(hasil.sampai).toBeUndefined();
  });
});

describe("ubahParam", () => {
  it("menghapus kunci saat nilainya kosong", () => {
    const hasil = ubahParam(
      new URLSearchParams("status=belum&halaman=3"),
      { status: undefined },
    );

    expect(hasil.toString()).toBe("halaman=3");
  });

  it("resetHalaman menghapus halaman", () => {
    const hasil = ubahParam(
      new URLSearchParams("halaman=3"),
      { status: "belum" },
      true,
    );

    expect(hasil.toString()).toBe("status=belum");
  });

  it("tanpa resetHalaman, halaman dipertahankan", () => {
    const hasil = ubahParam(
      new URLSearchParams("halaman=3"),
      { status: "belum" },
    );

    expect(hasil.get("halaman")).toBe("3");
  });

  it("tidak mengubah objek asal", () => {
    const lama = new URLSearchParams("halaman=3");

    ubahParam(lama, { halaman: 4 });

    expect(lama.get("halaman")).toBe("3");
  });
});

describe("keFilterApi", () => {
  it("menerjemahkan parameter URL ke parameter API", () => {
    expect(
      keFilterApi({
        halaman: 2,
        sort: "statusReview",
        arah: "asc",
        status: "sudah",
        dari: "2026-03-01",
        sampai: "2026-03-31",
      }),
    ).toEqual({
      page: 2,
      limit: UKURAN_HALAMAN,
      sortBy: "statusReview",
      order: "asc",
      statusReview: "sudah",
      from: "2026-03-01",
      to: "2026-03-31",
    });
  });
});
