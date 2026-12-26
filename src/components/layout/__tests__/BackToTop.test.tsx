import { fireEvent, render, screen } from "@testing-library/react";
import { BackToTop } from "@/components/layout/BackToTop";

const originalScrollY = Object.getOwnPropertyDescriptor(window, "scrollY");

function setScrollY(value: number) {
  Object.defineProperty(window, "scrollY", { configurable: true, value });
}

describe("BackToTop", () => {
  afterEach(() => {
    if (originalScrollY) {
      Object.defineProperty(window, "scrollY", originalScrollY);
    } else {
      Reflect.deleteProperty(window, "scrollY");
    }
  });

  it("is available when a restored scroll position already exceeds the threshold", () => {
    setScrollY(700);
    render(<BackToTop />);

    expect(screen.getByRole("button", { name: "Back to top" })).toBeInTheDocument();
  });

  it("lets the document motion preference control the return to the top", () => {
    setScrollY(700);
    render(<BackToTop />);
    fireEvent.click(screen.getByRole("button", { name: "Back to top" }));
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "auto" });
  });

  it("restores focus for a click without a pointer even when its count is nonzero", () => {
    setScrollY(700);
    render(
      <>
        <a id="skip-to-content" href="#main-content">Skip to content</a>
        <BackToTop />
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Back to top" }), { detail: 1 });
    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveFocus();
  });

  it("stays hidden at the threshold and appears when the page scrolls past it", () => {
    setScrollY(500);
    render(<BackToTop />);
    expect(screen.queryByRole("button", { name: "Back to top" })).not.toBeInTheDocument();

    setScrollY(501);
    fireEvent.scroll(window);
    expect(screen.getByRole("button", { name: "Back to top" })).toBeInTheDocument();
  });
});
