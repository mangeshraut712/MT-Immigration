import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import IntakeForm, {
  getStepErrors,
  hasIntakeConfirmation,
} from "@/components/features/intake/IntakeForm";
import { runtimeUiCopy } from "@/i18n/runtime-ui";
import {
  defaultIntakeFormData,
  intakeSchema,
  type IntakeFormData,
} from "@/server/schemas/intake";

const completeIntake: IntakeFormData = {
  ...defaultIntakeFormData,
  name: "Ada Lovelace",
  email: "ada@example.com",
  phone: "+1 (555) 123-4567",
  language: "English",
  caseType: "Visitor Visa",
  summary:
    "I need help understanding a visitor visa deadline and the next filing step.",
  consent: true,
};

function schemaAcceptsEmail(email: string) {
  const parsed = intakeSchema.safeParse({ ...completeIntake, email });
  if (parsed.success) {
    return true;
  }

  return !parsed.error.issues.some((issue) => issue.path[0] === "email");
}

describe("IntakeForm", () => {
  it("shows field errors and stays on the first step when required details are missing", async () => {
    const user = userEvent.setup();
    render(<IntakeForm />);

    await user.type(screen.getByLabelText("Phone"), ".......");
    await user.click(screen.getByRole("button", { name: /continue/i }));

    expect(screen.getByText("Enter the full name you want us to use.")).toBeVisible();
    expect(screen.getByText("Enter a valid email address.")).toBeVisible();
    expect(screen.getByText("Enter a phone number we can reach.")).toBeVisible();
    expect(screen.getByText("Choose the language you prefer.")).toBeVisible();
    expect(screen.getByRole("heading", { name: "Contact Information" })).toBeVisible();
  });

  it("accepts an email only when the intake schema accepts it", () => {
    const copy = runtimeUiCopy.en.intake;
    const samples = [
      "ada@example.com",
      "a@b.c",
      ".leading@example.com",
      `${"a".repeat(150)}@example.com`,
    ];

    expect(
      samples.map((email) => ({
        email,
        accepted: !getStepErrors(1, { ...completeIntake, email }, copy).email,
      })),
    ).toEqual(
      samples.map((email) => ({
        email,
        accepted: schemaAcceptsEmail(email),
      })),
    );
  });

  it("rejects on step 1 the emails the server schema would reject", () => {
    const copy = runtimeUiCopy.en.intake;
    const base = {
      ...defaultIntakeFormData,
      name: "Jo Doe",
      phone: "5551234567",
      language: "English",
    };

    for (const email of ["a@b.c", "john@example.c", "john@a..com"]) {
      expect(getStepErrors(1, { ...base, email }, copy).email).toBe(copy.errors.email);
    }
    expect(getStepErrors(1, { ...base, email: "john@example.com" }, copy).email).toBeUndefined();
  });
});

it("requires explicit intake confirmation before clearing the form", () => {
  expect(hasIntakeConfirmation({ success: true })).toBe(true);
  for (const data of [null, {}, { success: false }, { success: "true" }]) {
    expect(hasIntakeConfirmation(data)).toBe(false);
  }
});
