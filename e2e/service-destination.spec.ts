import { expect, test } from "@playwright/test";
import { sitePath } from "./paths";

for (const destination of ["pricing", "contact"]) {
  test(`service dialog sends keyboard focus to ${destination} only on navigation`, async ({ page, browserName }) => {
    await page.goto(sitePath("/en/"));
    const card = page.locator('#services button[aria-haspopup="dialog"]').first();
    const dialog = page.getByRole("dialog");
    await expect(page.locator(`#${destination} h2`)).toBeAttached();
    await card.scrollIntoViewIfNeeded();
    await card.press("Enter");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(card).toBeFocused();

    await card.press("Enter");
    await dialog.locator(`a[href$="#${destination}"]`).press("Enter");
    await expect(dialog).toHaveCount(0);
    await expect(page).toHaveURL(new RegExp(`#${destination}$`));
    const heading = page.locator(`#${destination} h2`);
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    // macOS WebKit uses Option+Tab to include links in keyboard navigation.
    const includeLinks = browserName === "webkit" && process.platform === "darwin";
    await page.keyboard.press(includeLinks ? "Alt+Tab" : "Tab");
    await expect(page.locator(`#${destination} :focus`)).toHaveCount(1);
    await expect(heading).not.toHaveAttribute("tabindex", "-1");

    // A reader can scroll back to the cards without changing the hash.
    await card.scrollIntoViewIfNeeded();
    await card.press("Enter");
    await dialog.locator(`a[href$="#${destination}"]`).press("Enter");
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
  });
}
