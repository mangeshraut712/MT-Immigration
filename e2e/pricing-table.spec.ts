import { expect, test } from "@playwright/test";
import { sitePath } from "./paths";

for (const locale of ["en", "ar", "hi"]) {
  test(`pricing columns remain reachable by keyboard in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto(sitePath(`/${locale}/#pricing`));
    const pricing = page.locator("#pricing");
    const viewport = pricing.locator("table").locator("..");
    await expect(viewport).toBeVisible();
    await expect.poll(() => viewport.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
    await pricing.locator("a").first().focus();
    await page.keyboard.press("Tab");
    await expect(viewport).toBeFocused();
    await expect(viewport).toHaveAccessibleName(await pricing.locator("h2").innerText());
    await page.keyboard.press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
    await expect.poll(() => viewport.evaluate(el => Math.abs(el.scrollLeft))).toBeGreaterThan(0);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect.poll(() => viewport.evaluate(el => el.hasAttribute("tabindex"))).toBe(false);
  });
}
