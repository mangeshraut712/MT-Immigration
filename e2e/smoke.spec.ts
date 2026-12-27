import { expect, test } from "@playwright/test";

import { sitePath } from "./paths";

test("skip link moves keyboard focus to the main content", async ({ page }) => {
  await page.goto(sitePath("/en/"));
  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Skip to content" });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("home page publishes a localized canonical url", async ({ page }) => {
  await page.goto(sitePath("/en/"));
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/en\/$/,
  );
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("arabic pages use a right-to-left document", async ({ page }) => {
  await page.goto(sitePath("/ar/"));
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});

test("intake validation stays on the contact step", async ({ page }) => {
  await page.goto(sitePath("/en/#contact"));
  await page.getByLabel("Phone").fill(".......");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Enter a phone number we can reach.")).toBeVisible();
  await expect(
    page.locator("form").getByRole("heading", { name: "Contact Information" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Case Details" }),
  ).toHaveCount(0);
});

test("language menu supports escape", async ({ page }) => {
  await page.goto(sitePath("/en/"));
  await page.getByRole("button", { name: /Current language/ }).click();
  const menu = page.getByRole("menu", { name: "Select Language" });
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
});

test("clicking the language trigger again dismisses the menu and restores focus", async ({ page }) => {
  await page.goto(sitePath("/en/"));
  const trigger = page.getByRole("button", { name: /Current language/ });
  await trigger.click();
  const current = page.locator('[role="menuitem"][aria-current="true"]');
  await expect(current).toBeFocused();
  // Check the blur window before click. Chromium otherwise focuses the
  // trigger on mouse down and can mask a WebKit reopen regression.
  await trigger.hover();
  await page.mouse.down();
  await expect(current).toBeFocused();
  await page.mouse.up();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("mobile navigation opens and closes from the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(sitePath("/en/"));
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  const dialog = page.getByRole("dialog", { name: "Mobile navigation" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Open navigation menu" }),
  ).toBeFocused();
});

test("an insight article exposes a working share control", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: undefined,
    });
  });
  await page.goto(
    sitePath(
      "/en/insights/eoir-shifted-immigration-filing-fee-payments-to-electronic-processing-only/",
    ),
  );
  await expect(page.getByRole("heading", { name: "What changed" })).toBeVisible();
  await page.getByRole("button", { name: "Share" }).click();
  await expect(page.getByRole("status")).toContainText(/copied|not available/i);
});

test("switching to desktop releases the mobile navigation scroll lock", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(sitePath("/en/"));
  const body = page.locator("body");
  const trigger = page.getByRole("button", { name: "Open navigation menu" });
  const menu = page.locator("#mobile-menu");
  await trigger.click();
  await expect(body).toHaveCSS("overflow-y", "hidden");

  await page.setViewportSize({ width: 900, height: 650 });
  await expect(menu).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(body).not.toHaveCSS("overflow-y", "hidden");
  await expect(menu).toHaveCount(0);
  await expect(
    page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Services", exact: true }),
  ).toBeFocused();
  await page.mouse.wheel(0, 500);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("short mobile navigation scrolls while the page stays locked", async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 300 });
  await page.goto(sitePath("/en/"));
  const trigger = page.getByRole("button", { name: "Open navigation menu" });
  await trigger.click();
  const menu = page.locator("#mobile-menu");
  const links = menu.getByRole("link");
  await expect(links.first()).toBeFocused();
  await expect(menu).toBeInViewport({ ratio: 0.99 });
  await menu.hover();
  await page.mouse.wheel(0, 900);
  await expect(links.last()).toBeInViewport({ ratio: 0.99 });
  await expect(page.locator("body")).toHaveCSS("overflow-y", "hidden");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

for (const locale of ["en", "ar"]) {
  test(`mobile language choices stay in reach in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(sitePath(`/${locale}/`));
    await page.locator('[aria-controls="mobile-menu"]').click();
    const menu = page.locator("#mobile-menu");
    const trigger = menu.locator('[aria-haspopup="menu"]');
    await trigger.click();
    const options = menu.getByRole("menuitem");
    await page.keyboard.press("End");
    await expect(options.last()).toBeFocused();
    await expect(options.last()).toBeInViewport({ ratio: 0.99 });
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await expect(menu).toBeVisible();
  });
}

test("Back to top restores keyboard navigation and respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(sitePath("/en/"));
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
  const back = page.getByRole("button", { name: "Back to top" });
  await back.focus();
  await back.press("Enter");
  await expect(back).toBeHidden();
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).not.toHaveCSS("width", "1px");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("Back to top keeps the skip link unobtrusive for mouse users", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(sitePath("/en/"));
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
  const back = page.getByRole("button", { name: "Back to top" });
  await back.click();
  await expect(back).toBeHidden();
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toHaveCSS("width", "1px");
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
  await back.evaluate((button) => button.dispatchEvent(new PointerEvent("click", {
    bubbles: true, pointerType: "mouse", detail: 1,
  })));
  await expect(skip).toBeFocused();
});
