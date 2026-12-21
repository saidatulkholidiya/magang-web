
import { describe, expect, it } from "vitest";
import { bacaAngkaPositif } from "./url";

describe("bacaAngkaPositif", () => {
  it.each([
    ["1", 1],
    ["7", 7],
    ["007", 7],
    ["9007199254740991", 9007199254740991],
  ])("menerima %s", (teks, hasil) => {
    expect(bacaAngkaPositif(teks)).toBe(hasil);
  });

  it.each([
    "0",
    "-1",
    "1.5",
    "1e3",
    "0x10",
    "abc",
    "",
    " 5",
    "5 ",
    "9007199254740992",
  ])("menolak %s", (teks) => {
    expect(bacaAngkaPositif(teks)).toBeNull();
  });

  it("menolak null dan undefined", () => {
    expect(bacaAngkaPositif(null)).toBeNull();
    expect(bacaAngkaPositif(undefined)).toBeNull();
  });
});
