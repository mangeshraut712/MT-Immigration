import { expect, test } from "@playwright/test";
import { sitePath } from "./paths";

for (const view of ["case-studies", "news", "analysis"]) {
  test(`the home ${view} link selects only its Insights section`, async ({ page }) => {
    await page.goto(sitePath("/en/"));
    await page.locator(`#insights a[href*="view=${view}"]`).click();
    await expect(page).toHaveURL(new RegExp(`view=${view}`));
    await expect(page.locator("#featured-story")).toHaveCount(0);
    const section = view === "analysis" ? "blogs" : view;
    await expect(page.locator("#case-studies, #news, #blogs")).toHaveCount(1);
    await expect(page.locator(`#${section}`)).toBeVisible();
  });
}

test("changing a filter keeps the URL and browser history in sync", async ({ page }) => {
  await page.goto(sitePath("/en/insights/?view=unknown&from=home-insights#top"));
  const all = page.getByRole("button", { name: "All", exact: true });
  const news = page.getByRole("button", { name: "News", exact: true });
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await news.click();
  await expect(news).toHaveAttribute("aria-pressed", "true");
  const url = new URL(page.url());
  expect(url.searchParams.get("view")).toBe("news");
  expect(url.searchParams.get("from")).toBe("home-insights");
  expect(url.hash).toBe("#top");
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.reload();
  await expect(news).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#featured-story")).toHaveCount(0);
  expect(errors).toEqual([]);
  await all.click();
  expect(new URL(page.url()).searchParams.has("view")).toBe(false);
  await page.goBack();
  await expect(news).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#featured-story, #case-studies, #blogs")).toHaveCount(0);
  await expect(page.locator("#news")).toBeVisible();
  await page.goForward();
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#featured-story, #case-studies, #news, #blogs")).toHaveCount(4);
});

test("the exported feed does not offer inert filters before hydration", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto(sitePath("/en/insights/"));
    await expect(page.locator("#featured-story").first()).toBeAttached();
    await expect(page.getByRole("button", { name: "News", exact: true })).toBeDisabled();
  } finally {
    await page.close();
  }
});
