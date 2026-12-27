import { expect, test } from "@playwright/test";
import { docketZipPuzzles } from "../src/content/docketZipPuzzles";
import { sitePath } from "./paths";

for (const key of ["Enter", "Space"]) {
  test(`a drag can be reversed with one ${key} activation`, async ({ page }) => {
    await page.goto(sitePath("/en/brief-break/"));
    const first = page.getByRole("button", { name: /^Fact 1,/ });
    await expect(first).toHaveAttribute("aria-pressed", "true");
    const title = await page.getByRole("heading", { level: 2 }).first().innerText();
    const puzzle = docketZipPuzzles.find((entry) => entry.title === title.trim());
    if (!puzzle) throw new Error(`Unknown puzzle: ${title}`);
    const { row, col } = puzzle.solution[1];
    const next = page.getByRole("button", {
      name: new RegExp(`^Grid cell ${row + 1}, ${col + 1},`),
    });

    for (const button of ["right", "middle"] as const) {
      await next.click({ button });
      await expect(first).toHaveAttribute("aria-pressed", "true");
    }

    // A finger resting outside the board makes the next touch non-primary.
    // It can still start a move even if the browser sends no click.
    const touch = { pointerType: "touch", pointerId: 7, isPrimary: false, button: 0 };
    await next.dispatchEvent("pointerdown", touch);
    await next.dispatchEvent("pointerup", touch);
    await expect(next).toHaveAttribute("aria-pressed", "true");
    await first.press(key);
    await expect(first).toHaveAttribute("aria-pressed", "true");

    // Once a trace starts, a different finger cannot move or end it.
    const owner = { ...touch, pointerId: 5, isPrimary: true };
    await first.dispatchEvent("pointerdown", owner);
    await next.dispatchEvent("pointerover", touch);
    await next.dispatchEvent("pointerdown", touch);
    await next.dispatchEvent("pointerup", touch);
    await expect(first).toHaveAttribute("aria-pressed", "true");
    await next.dispatchEvent("pointerover", owner);
    await next.dispatchEvent("pointerup", owner);
    await expect(next).toHaveAttribute("aria-pressed", "true");
    await first.press(key);

    await first.dragTo(next);
    await expect(next).toHaveAttribute("aria-pressed", "true");
    await first.press(key);
    await expect(first).toHaveAttribute("aria-pressed", "true");

    // A pointer press already handles the move before its click arrives.
    await next.click();
    await expect(next).toHaveAttribute("aria-pressed", "true");
    await first.click();
    await expect(first).toHaveAttribute("aria-pressed", "true");
  });
}
