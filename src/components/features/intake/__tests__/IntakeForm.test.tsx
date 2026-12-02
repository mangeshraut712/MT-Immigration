import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import IntakeForm, { getStepErrors } from "@/components/features/intake/IntakeForm";
import { runtimeUiCopy } from "@/i18n/runtime-ui";
import { defaultIntakeFormData } from "@/server/schemas/intake";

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
