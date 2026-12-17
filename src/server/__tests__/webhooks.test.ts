import { createHmac } from "node:crypto";

import { buildSignedWebhookHeaders } from "@/server/webhooks";

describe("buildSignedWebhookHeaders", () => {
  it("always sends a delivery id and ISO timestamp", () => {
    const headers = buildSignedWebhookHeaders("{}");

    expect(headers["Content-Type"]).toBe("application/json");
    expect(headers["X-Webhook-Delivery"]).toMatch(/^[0-9a-f-]{36}$/);
    expect(new Date(headers["X-Webhook-Timestamp"]).toISOString()).toBe(headers["X-Webhook-Timestamp"]);
    expect(headers).not.toHaveProperty("X-Webhook-Signature");
    expect(headers).not.toHaveProperty("Authorization");
  });

  it("signs timestamp.body with HMAC-SHA256 so receivers can verify it", () => {
    const body = JSON.stringify({ intakeId: "abc" });
    const headers = buildSignedWebhookHeaders(body, { signingSecret: "  s3cret  " });

    const expected = createHmac("sha256", "s3cret")
      .update(headers["X-Webhook-Timestamp"] + "." + body)
      .digest("hex");
    expect(headers["X-Webhook-Signature"]).toBe(expected);
  });

  it("adds a trimmed bearer token and ignores blank or null credentials", () => {
    expect(buildSignedWebhookHeaders("{}", { bearerToken: " tok " }).Authorization).toBe("Bearer tok");

    const blank = buildSignedWebhookHeaders("{}", { bearerToken: "   ", signingSecret: null });
    expect(blank).not.toHaveProperty("Authorization");
    expect(blank).not.toHaveProperty("X-Webhook-Signature");
  });

  it("uses a fresh delivery id per call", () => {
    expect(buildSignedWebhookHeaders("{}")["X-Webhook-Delivery"]).not.toBe(
      buildSignedWebhookHeaders("{}")["X-Webhook-Delivery"],
    );
  });
});
