import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider, useTheme } from "../theme-provider";
import { ThemeToggle } from "../theme-toggle";

const key = "mt-immigration-theme";

function ChooseLight() {
  const { setTheme } = useTheme();
  return <button onClick={() => setTheme("light")}>Choose light</button>;
}

beforeEach(() => {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  jest.spyOn(window, "matchMedia").mockReturnValue({ ...media, matches: true });
});

afterEach(() => {
  jest.restoreAllMocks();
  localStorage.removeItem(key);
  document.documentElement.classList.remove("dark");
  document.documentElement.style.colorScheme = "";
});

it.each(["blocked", "invalid"])("uses the system theme when storage is %s", mode => {
  if (mode === "blocked") {
    jest.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("Storage unavailable", "SecurityError");
    });
  } else {
    localStorage.setItem(key, "invalid");
  }
  render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
  expect(document.documentElement).toHaveClass("dark");
  fireEvent.click(screen.getByRole("button", { name: "Switch to light theme" }));
  expect(document.documentElement.style.colorScheme).toBe("light");
});

it("keeps explicit and toggle choices usable when writes fail", () => {
  jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("Storage full", "QuotaExceededError");
  });
  render(<ThemeProvider><ChooseLight /><ThemeToggle /></ThemeProvider>);
  fireEvent.click(screen.getByText("Choose light"));
  expect(document.documentElement.style.colorScheme).toBe("light");
  fireEvent.click(screen.getByRole("button", { name: "Switch to dark theme" }));
  expect(document.documentElement).toHaveClass("dark");
});

it("honors a saved choice and persists a new one", () => {
  localStorage.setItem(key, "light");
  render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
  fireEvent.click(screen.getByRole("button", { name: "Switch to dark theme" }));
  expect(localStorage.getItem(key)).toBe("dark");
});
