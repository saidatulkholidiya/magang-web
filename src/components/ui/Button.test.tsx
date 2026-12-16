
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("memanggil onClick saat tombol diklik", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<Button onClick={onClick}>Simpan</Button>);

    await user.click(screen.getByRole("button", { name: "Simpan" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("tidak memanggil onClick saat tombol dinonaktifkan", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Button onClick={onClick} disabled>
        Simpan
      </Button>,
    );

    await user.click(screen.getByRole("button", { name: "Simpan" }));

    expect(onClick).not.toHaveBeenCalled();
  });

  it('menggunakan type="button" sebagai nilai bawaan', () => {
    render(<Button>Simpan</Button>);

    expect(screen.getByRole("button", { name: "Simpan" })).toHaveAttribute(
      "type",
      "button",
    );
  });

  it('mendukung type="submit"', () => {
    render(<Button type="submit">Kirim</Button>);

    expect(screen.getByRole("button", { name: "Kirim" })).toHaveAttribute(
      "type",
      "submit",
    );
  });
});
