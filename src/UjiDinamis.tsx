const GAYA: Record<"bahaya", string> = {
  bahaya: "bg-red-600 text-white hover:bg-red-700",
};

export function UjiDinamis() {
  return (
    <button
      type="button"
      className={`${GAYA.bahaya} px-4 py-2 rounded-md`}
    >
      SEMENTARA: tombol Record
    </button>
  );
}