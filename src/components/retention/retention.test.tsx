import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FavouriteButton } from "./FavouriteButton";
import { RetentionSection } from "./RetentionSection";
import { InstallPrompt } from "./InstallPrompt";
import { ShareFileButton } from "./ShareFileButton";
import { FAVOURITES_KEY, RECENT_KEY, VISITS_KEY } from "@/lib/retention";

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  vi.restoreAllMocks();
});

describe("FavouriteButton", () => {
  it("toggles aria-pressed and persists locally", () => {
    render(<FavouriteButton slug="emi-calculator" toolName="EMI Calculator" />);
    const button = screen.getByRole("button", { name: /add emi calculator to favourites/i });
    expect(button).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(JSON.parse(window.localStorage.getItem(FAVOURITES_KEY)!)).toEqual(["emi-calculator"]);
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(JSON.parse(window.localStorage.getItem(FAVOURITES_KEY)!)).toEqual([]);
  });

  it("Hindi labels (drafted)", () => {
    render(<FavouriteButton slug="emi-calculator" toolName="EMI कैलकुलेटर" lang="hi" />);
    expect(screen.getByRole("button", { name: /पसंदीदा में जोड़ें/ })).toBeInTheDocument();
  });
});

describe("RetentionSection", () => {
  it("renders nothing when empty (no empty-state clutter)", () => {
    const { container } = render(<RetentionSection />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows favourites + recents with device-only note and clear", () => {
    window.localStorage.setItem(FAVOURITES_KEY, JSON.stringify(["emi-calculator"]));
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(["gst-calculator", "unknown-tool"]));
    render(<RetentionSection />);
    expect(screen.getByRole("heading", { name: "Your tools" })).toBeInTheDocument();
    expect(screen.getByText(/saved only on this device/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /emi calculator/i })).toHaveAttribute(
      "href",
      "/tools/emi-calculator",
    );
    expect(screen.getByRole("link", { name: /gst calculator/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /clear recent/i }));
    expect(window.localStorage.getItem(RECENT_KEY)).toBeNull();
    expect(screen.queryByRole("link", { name: /gst calculator/i })).toBeNull();
  });

  it("hub variant filters to the category", () => {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(["emi-calculator", "image-compressor"]));
    render(<RetentionSection category="Finance" withContainer={false} />);
    expect(screen.getByRole("link", { name: /emi calculator/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /image compressor/i })).toBeNull();
  });
});

describe("InstallPrompt", () => {
  it("does not show on a first visit", () => {
    render(<InstallPrompt />);
    expect(screen.queryByText(/home screen/i)).toBeNull();
  });

  it("shows iOS instructions on a repeat visit and remembers dismissal", () => {
    window.localStorage.setItem(VISITS_KEY, "3");
    Object.defineProperty(window.navigator, "userAgent", {
      value:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1",
      configurable: true,
    });
    render(<InstallPrompt />);
    expect(screen.getByText(/add to home screen/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /not now/i }));
    expect(screen.queryByText(/add to home screen/i)).toBeNull();
    expect(window.localStorage.getItem("toolkart:install-dismissed-at")).not.toBeNull();
  });
});

describe("ShareFileButton", () => {
  it("renders nothing where file sharing is unsupported", () => {
    const { container } = render(
      <ShareFileButton fileName="a.jpg" mimeType="image/jpeg" getBlob={() => new Blob(["x"])} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("shares the file where supported", async () => {
    const share = vi.fn(async () => {});
    Object.defineProperty(window.navigator, "share", { value: share, configurable: true });
    Object.defineProperty(window.navigator, "canShare", {
      value: () => true,
      configurable: true,
    });
    render(
      <ShareFileButton
        fileName="photo.jpg"
        mimeType="image/jpeg"
        getBlob={() => new Blob(["x"], { type: "image/jpeg" })}
      />,
    );
    fireEvent.click(await screen.findByRole("button", { name: /share file/i }));
    await vi.waitFor(() => expect(share).toHaveBeenCalled());
    // cleanup for other tests
    Object.defineProperty(window.navigator, "share", { value: undefined, configurable: true });
    Object.defineProperty(window.navigator, "canShare", { value: undefined, configurable: true });
  });
});
