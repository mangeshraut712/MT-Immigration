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

test("chat reveals an external opener but leaves contact navigation alone", async ({ page }) => {
  await page.goto(sitePath("/en/insights/"));
  await page.keyboard.press("Tab");
  const opener = page.getByRole("button", { name: "Open chat" });
  await expect(opener).toBeVisible({ timeout: 15000 });
  const source = page.locator("main a[href]:visible").first();
  const composer = page.locator("#chat-composer");
  await source.focus();
  await page.evaluate(() => window.dispatchEvent(new Event("open-chat")));
  await expect(composer).toBeFocused();
  await expect(opener).toHaveCount(0);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect(source).not.toBeInViewport();
  await composer.press("Escape");
  await expect(source).toBeFocused();
  await expect(source).toBeInViewport();

  await opener.press("Enter");
  await expect(composer).toBeFocused();
  await expect(opener).toHaveCount(0);
  await page.evaluate(() => {
    document.addEventListener("focusin", ({ target }) => {
      if (target instanceof Element && target.matches('[aria-controls="mt-chat-dialog"]')) {
        document.body.dataset.launcherFocused = "true";
      }
    });
  });
  await page.locator('#mt-chat-dialog a[href$="#contact"]').last().press("Enter");
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator("#contact")).toBeInViewport();
  await expect(page.locator("#contact")).toBeFocused();
  await expect(composer).toHaveCount(0);
  await expect(page.locator("body")).not.toHaveAttribute("data-launcher-focused", "true");
});

test("chat focuses the existing contact section from the home page", async ({ page }) => {
  await page.goto(sitePath("/en/"));
  await page.keyboard.press("Tab");
  const contact = page.locator("#contact");
  await expect(contact).toBeAttached();
  await page.getByRole("button", { name: "Open chat" }).press("Enter");
  await expect(page.locator("#chat-composer")).toBeFocused();
  await page.locator('#mt-chat-dialog a[href$="#contact"]').last().press("Enter");
  await expect(page).toHaveURL(/#contact$/);
  await expect(contact).toBeFocused();
  await expect(contact).toBeInViewport();
});

test("holding Enter waits for the preceding home section to settle", async ({ page }) => {
  await page.goto(sitePath("/en/"));
  await page.keyboard.press("Tab");
  const contact = page.locator("#contact");
  await expect(contact).toBeAttached();
  await page.getByRole("button", { name: "Open chat" }).press("Enter");
  await expect(page.locator("#chat-composer")).toBeFocused();
  await contact.evaluate((section) => {
    const loading = document.createElement("div");
    loading.dataset.deferredSection = "";
    loading.id = "delayed-section";
    section.before(loading);
  });
  await page.locator('#mt-chat-dialog a[href$="#contact"]').last().press("Enter");
  await expect(page).toHaveURL(/#contact$/);
  await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", repeat: true }));
    const content = document.createElement("div");
    content.style.height = "200vh";
    document.getElementById("delayed-section")?.replaceWith(content);
  });
  await expect(contact).toBeFocused();
  await expect(contact).toBeInViewport();
});

for (const [id, question] of [
  ["services", "What services do you offer?"],
  ["pricing", "How much is a consultation?"],
]) {
  for (const path of ["/en/", "/en/insights/"]) {
    test(`chat hands keyboard focus to ${id} from ${path}`, async ({ page }) => {
      await page.goto(sitePath(path));
      await page.keyboard.press("Tab");
      await page.getByRole("button", { name: "Open chat" }).press("Enter");
      const dialog = page.locator("#mt-chat-dialog");
      await dialog.getByRole("button", { name: question, exact: true }).press("Enter");
      await dialog.locator(`a[href$="#${id}"]`).last().press("Enter");
      const section = page.locator(`#${id}`);
      await expect(section).toBeFocused();
      await expect(section).toBeInViewport();
      await page.keyboard.press("Tab");
      await expect(section).not.toBeFocused();
      await expect(section).not.toHaveAttribute("tabindex", "-1");
    });
  }
}

test("late layout changes keep the chat destination visible until user input", async ({ page }) => {
  await page.goto(sitePath("/en/"));
  await page.keyboard.press("Tab");
  const contact = page.locator("#contact");
  await expect(contact).toBeAttached();
  await page.getByRole("button", { name: "Open chat" }).press("Enter");
  await page.locator('#mt-chat-dialog a[href$="#contact"]').last().press("Enter");
  await expect(contact).toBeFocused();
  await contact.evaluate((section) => {
    document.documentElement.style.overflowAnchor = "none";
    const spacer = document.createElement("div");
    spacer.style.height = "200vh";
    section.before(spacer);
  });
  await expect(contact).toBeInViewport();
  await page.keyboard.press("Home");
  await expect(contact).not.toBeInViewport();
});

for (const target of ["service card", "navigation link"]) {
  test(`initial fragment reveal preserves a focused ${target}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    let resume!: () => void;
    const ready = new Promise<void>((resolve) => { resume = resolve; });
    await page.route("**/*.js*", async (route) => {
      if (route.request().resourceType() === "script") await ready;
      await route.continue();
    });
    await page.goto(sitePath("/en/#services"), { waitUntil: "commit" });
    const control = target === "service card"
      ? page.locator('#services button[aria-haspopup="dialog"]').first()
      : page.locator("nav a[href]").first();
    try {
      await expect(control).toBeVisible();
      await control.focus();
      await expect(control).toBeFocused();
    } finally {
      resume();
    }
    await page.waitForLoadState("load");
    await expect(page.getByRole("button", { name: "Switch to light theme" }).first()).toBeVisible();
    await expect(page.locator("#contact h2")).toBeAttached();
    await expect(control).toBeFocused();
    if (target === "navigation link") return;
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
  });
}
