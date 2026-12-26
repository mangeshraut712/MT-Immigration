import { expect, test } from "@playwright/test";
import { sitePath } from "./paths";

test("Back and Forward dismiss mobile navigation and restore page scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(sitePath("/en/"));
  const toggle = page.locator('[aria-controls="mobile-menu"]');
  const menu = page.locator("#mobile-menu");
  await toggle.click();
  await menu.locator('a[href$="#services"]').click();
  await expect(page).toHaveURL(/#services$/);
  await expect(menu).toHaveCount(0);

  for (const direction of ["back", "forward"]) {
    await toggle.click();
    await expect(menu).toBeVisible();
    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
    if (direction === "back") {
      await page.goBack();
      await expect(page).toHaveURL(/\/en\/$/);
    } else {
      await page.goForward();
      await expect(page).toHaveURL(/#services$/);
    }
    await expect(menu).toHaveCount(0);
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
    await expect(toggle).toBeFocused();
  }
});
