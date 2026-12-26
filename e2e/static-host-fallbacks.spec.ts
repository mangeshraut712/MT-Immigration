import { expect, test } from "@playwright/test";

import { sitePath } from "./paths";

async function fillIntakeContact(page: import("@playwright/test").Page) {
  await page.getByLabel("Full Name").fill("Test Visitor");
  await page.getByLabel("Email Address").fill("visitor@example.com");
  await page.getByLabel("Phone").fill("+1 (555) 555-0101");
  await page.getByRole("combobox", { name: "Preferred Language" }).click();
  await page.getByRole("option", { name: "English", exact: true }).click();
}

test("repeated Enter during intake transitions moves only one step", async ({ page }) => {
  await page.goto(sitePath("/en/#contact"));
  await fillIntakeContact(page);

  const activateTwice = async (name: string) => {
    await page.getByRole("button", { name, exact: true }).focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
  };

  await activateTwice("Continue");
  await expect(page.getByLabel("Brief Summary")).toBeVisible();
  await activateTwice("Back");
  await expect(page.getByLabel("Full Name")).toHaveValue("Test Visitor");
});

test("Continue on the departing case step cannot validate after Back", async ({ page }) => {
  await page.goto(sitePath("/en/#contact"));
  await fillIntakeContact(page);
  const next = page.getByRole("button", { name: "Continue", exact: true });
  await next.click();
  await expect(page.getByLabel("Brief Summary")).toBeVisible();

  // Activate both controls before the exit animation removes the old step.
  await page.getByRole("button", { name: "Back", exact: true }).evaluate((back) => {
    const forward = back.nextElementSibling as HTMLButtonElement;
    (back as HTMLButtonElement).click();
    forward.click();
  });

  await expect(page.getByLabel("Full Name")).toHaveValue("Test Visitor");
  await expect(
    page.getByText("Please complete the required fields before continuing."),
  ).toHaveCount(0);
  await next.click();
  await expect(page.getByLabel("Brief Summary")).toBeVisible();
  const error = page.getByText("Choose the matter you want help with.");
  await expect(error).toHaveCount(0);
  await next.click();
  await expect(error).toBeVisible();
});

async function fillIntakeCase(page: import("@playwright/test").Page) {
  await fillIntakeContact(page);
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByRole("combobox", { name: "Case Type" }).click();
  await page
    .getByRole("option", { name: "Visitor Visa (B1/B2)", exact: true })
    .click();
  await page
    .getByLabel("Brief Summary")
    .fill("I need help understanding the next steps for my visitor visa.");
}

for (const first of ["Continue", "Back"] as const) {
  test(`intake ignores the opposite button while leaving Case Details via ${first}`, async ({ page }) => {
    await page.goto(sitePath("/en/#contact"));
    await fillIntakeCase(page);
    const second = first === "Continue" ? "Back" : "Continue";
    const firstButton = page.getByRole("button", { name: first, exact: true });
    const secondButton = page.getByRole("button", { name: second, exact: true });
    await firstButton.focus();
    await page.keyboard.press("Enter");
    await secondButton.focus();
    await page.keyboard.press("Enter");

    if (first === "Continue") {
      await expect(page.getByRole("heading", { name: "Review & Submit" })).toBeVisible();
    } else {
      await expect(page.getByLabel("Full Name")).toHaveValue("Test Visitor");
    }
  });
}

async function advanceIntakeToReview(page: import("@playwright/test").Page) {
  await fillIntakeCase(page);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(
    page.getByRole("heading", { name: "Review & Submit" }),
  ).toBeVisible();
  await page
    .getByRole("checkbox", { name: /I understand this form is for intake review only/i })
    .check();
}

test("unconfigured payment methods lead to localized contact help", async ({ page }) => {
  await page.goto(sitePath("/en/#payments"));

  await expect(
    page.getByRole("link", { name: "Request card payment link" }),
  ).toHaveAttribute("href", /\/en\/#contact$/);
  await expect(
    page.getByText(
      "Online checkout is unavailable on this site. Contact billing to request a provider-hosted payment link; no payment is collected on this site.",
    ),
  ).toBeVisible();
});

test("the intake review stays fixed until the request settles", async ({ page }) => {
  const pages = process.env.GITHUB_PAGES === "true";
  let requests = 0;
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/intake", async (route) => {
    requests += 1;
    await pending;
    await route.fulfill({ status: 503, json: { error: "Please retry later." } });
  });

  await page.goto(sitePath("/en/#contact"));
  await advanceIntakeToReview(page);
  const back = page.getByRole("button", { name: "Back", exact: true });
  const consent = page.getByRole("checkbox", {
    name: /I understand this form is for intake review only/i,
  });
  try {
    await page.getByRole("button", { name: "Submit Request" }).click();
    if (!pages) {
      await expect.poll(() => requests).toBe(1);
      await expect(back).toBeDisabled();
      await expect(consent).toBeDisabled();
    }
  } finally {
    release();
  }

  await expect(page.locator("form [role='alert']")).toContainText(
    pages ? "This static site cannot accept intake submissions." : "Please retry later.",
  );
  expect(requests).toBe(pages ? 0 : 1);
  await expect(consent).toBeEnabled();
  await back.click();
  await expect(page.getByLabel("Brief Summary")).toHaveValue(
    "I need help understanding the next steps for my visitor visa.",
  );
});

test("an HTML intake error remains readable on a static host", async ({ page }) => {
  await page.route("**/api/intake", (route) =>
    route.fulfill({
      status: 404,
      contentType: "text/html",
      body: "<!doctype html><title>Not found</title>",
    }),
  );
  await page.goto(sitePath("/en/#contact"));
  await advanceIntakeToReview(page);

  await page.getByRole("button", { name: "Submit Request" }).click();

  const alert = page.locator("form [role='alert']");
  await expect(alert).toContainText(
    "This static site cannot accept intake submissions. Please contact the office directly.",
  );
  await expect(alert).not.toContainText("Unexpected token");
  await expect(
    page.getByRole("heading", { name: "Review & Submit" }),
  ).toBeVisible();
  await expect(page.getByText("Test Visitor")).toBeVisible();
});

test("chat provides a local fallback when its API is unavailable", async ({ page }) => {
  await page.route("**/api/chat", (route) =>
    route.fulfill({
      status: 404,
      contentType: "text/html",
      body: "<!doctype html><title>Not found</title>",
    }),
  );
  await page.goto(sitePath("/en/"));
  await page.getByRole("button", { name: "Open chat" }).click();
  await page
    .getByLabel("Ask an immigration question")
    .fill("I have an immigration court date.");
  await page.getByRole("button", { name: "Send message" }).click();

  await expect(
    page.getByText(/facing removal proceedings/i),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText(
    "AI is temporarily unavailable. Showing general guidance only.",
  );
});
