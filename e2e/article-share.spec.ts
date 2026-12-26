import { expect, test } from "@playwright/test";

import { sitePath } from "./paths";

const article = sitePath(
  "/en/insights/eoir-shifted-immigration-filing-fee-payments-to-electronic-processing-only/",
);

test("a second activation cannot copy the URL while sharing", async ({ page }) => {
  await page.addInitScript(() => {
    let calls = 0;
    Object.defineProperty(navigator, "share", {
      value: async () => {
        document.body.dataset.shares = String(++calls);
        if (calls > 1) throw new DOMException("Busy", "InvalidStateError");
        await new Promise<void>((resolve) => {
          window.addEventListener("finish-share", () => resolve(), { once: true });
        });
      },
    });
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async () => {
          document.body.dataset.copied = "yes";
        },
      },
    });
  });
  await page.goto(article);
  const share = page.getByRole("button", { name: "Share" });
  await share.click();
  await expect(page.locator("body")).toHaveAttribute("data-shares", "1");
  await page.keyboard.press("Enter");
  await page.evaluate(() => window.dispatchEvent(new Event("finish-share")));
  await expect(share).toBeEnabled();
  await expect(share).toBeFocused();
  expect(await page.locator("body").getAttribute("data-copied")).toBeNull();
  await expect(page.locator("body")).toHaveAttribute("data-shares", "1");
});

test("cancelling a retry clears the previous fallback message", async ({ page }) => {
  await page.addInitScript(() => {
    let first = true;
    Object.defineProperty(navigator, "share", {
      value: async () => {
        if (!first) throw new DOMException("Cancelled", "AbortError");
        first = false;
        throw new DOMException("Denied", "NotAllowedError");
      },
    });
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.goto(article);
  const share = page.getByRole("button", { name: "Share" });
  await share.click();
  await expect(page.getByRole("status")).toContainText("not available");
  await share.click();
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect(share).toBeEnabled();
});
