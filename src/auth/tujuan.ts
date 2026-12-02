
export function ambilTujuan(
  state: unknown,
  bawaan: string = "/jurnal"
): string {
  if (
    typeof state !== "object" ||
    state === null ||
    !("dari" in state)
  ) {
    return bawaan;
  }

  const { dari } = state;

  if (typeof dari !== "string") {
    return bawaan;
  }

  // HANYA path internal. Tolak alamat luar dan path yang berisiko.
  if (
    !dari.startsWith("/") ||
    dari.startsWith("//") ||
    dari.startsWith("/\\") ||
    dari.startsWith("/login")
  ) {
    return bawaan;
  }

  return dari;
}
