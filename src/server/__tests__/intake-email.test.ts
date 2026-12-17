import { firmConfig } from "@/config/firm";
import { sendIntakeConfirmationEmail } from "@/server/intake-email";
import type { IntakeFormData } from "@/server/schemas/intake";

const intake = {
  name: "Ana <script>alert(1)<\/script>",
  email: "ana@example.com",
  caseType: "Asylum & \"withholding\"",
} as IntakeFormData;

const env = { ...process.env };
const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock as unknown as typeof fetch;
  process.env.RESEND_API_KEY = "re_test";
  process.env.INTAKE_CONFIRMATION_FROM_EMAIL = "office@example.com";
  delete process.env.INTAKE_CONFIRMATION_REPLY_TO;
});

afterAll(() => {
  process.env = env;
});

describe("sendIntakeConfirmationEmail", () => {
  it("does not attempt a send without a Resend key and sender", async () => {
    delete process.env.RESEND_API_KEY;
    await expect(sendIntakeConfirmationEmail(intake)).resolves.toEqual({ attempted: false, sent: false });

    process.env.RESEND_API_KEY = "re_test";
    process.env.INTAKE_CONFIRMATION_FROM_EMAIL = "  ";
    await expect(sendIntakeConfirmationEmail(intake)).resolves.toEqual({ attempted: false, sent: false });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts to Resend with the client as recipient and the firm as reply-to", async () => {
    fetchMock.mockResolvedValue({ ok: true });

    await expect(sendIntakeConfirmationEmail(intake)).resolves.toEqual({ attempted: true, sent: true });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers.Authorization).toBe("Bearer re_test");
    const payload = JSON.parse(init.body);
    expect(payload).toMatchObject({ from: "office@example.com", to: ["ana@example.com"], reply_to: firmConfig.contact.email });
    expect(payload.subject).toContain(firmConfig.shortName);
  });

  it("escapes the client's name and case type in the HTML body only", async () => {
    fetchMock.mockResolvedValue({ ok: true });
    process.env.INTAKE_CONFIRMATION_REPLY_TO = "intake@example.com";

    await sendIntakeConfirmationEmail(intake);

    const payload = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(payload.reply_to).toBe("intake@example.com");
    expect(payload.html).toContain("Ana &lt;script&gt;alert(1)&lt;/script&gt;");
    expect(payload.html).toContain("Asylum &amp; &quot;withholding&quot;");
    expect(payload.html).not.toContain("<script>");
    expect(payload.text).toContain("Hello Ana <script>alert(1)<\/script>,");
  });

  it("reports a failed send for an error status or a network error", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false }).mockRejectedValueOnce(new Error("offline"));

    await expect(sendIntakeConfirmationEmail(intake)).resolves.toEqual({ attempted: true, sent: false });
    await expect(sendIntakeConfirmationEmail(intake)).resolves.toEqual({ attempted: true, sent: false });
  });
});
