import { CHAT_MESSAGE_MAX_LENGTH, chatMessageSchema } from "../chat";

describe("chatMessageSchema", () => {
  it("keeps a message up to the shared message limit instead of cutting it at 2000", () => {
    const content = "a".repeat(2_500);

    const result = chatMessageSchema.safeParse({ role: "user", content });

    expect(result.success).toBe(true);
    expect(result.success && result.data.content.length).toBe(2_500);
  });

  it("never lets a message exceed the limit", () => {
    const content = "a".repeat(CHAT_MESSAGE_MAX_LENGTH + 500);

    const result = chatMessageSchema.safeParse({ role: "user", content });

    expect(result.success && result.data.content.length).toBe(
      CHAT_MESSAGE_MAX_LENGTH,
    );
  });
});
