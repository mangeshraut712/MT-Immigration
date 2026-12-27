import { expect, test } from "@playwright/test";
import { sitePath } from "./paths";

test("chat wraps focus around enabled controls and returns to the launcher", async ({ page }) => {
  await page.goto(sitePath("/en/insights/"));
  await page.keyboard.press("Tab");
  const opener = page.getByRole("button", { name: "Open chat" });
  await opener.press("Enter");
  const dialog = page.locator("#mt-chat-dialog");
  const composer = dialog.locator("textarea");
  await expect(composer).toBeFocused();
  await expect(opener).toHaveCount(0);
  for (const draft of ["", "Example draft"]) {
    await composer.fill(draft);
    const controls = dialog.locator("button:enabled:visible, textarea:enabled:visible, a[href]:visible");
    await controls.first().press("Shift+Tab");
    await expect(controls.last()).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(controls.first()).toBeFocused();
  }
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.locator(":focus")).toHaveCount(0);
  await expect(dialog).toHaveCount(0);
  await opener.press("Enter");
  await expect(composer).toBeFocused();
  await expect(opener).toHaveCount(0);
  await dialog.locator("button").first().click();
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});
