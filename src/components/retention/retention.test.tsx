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

describe("SaveToolPrompt / StarHint / NextStepCards (retention batch)", () => {
  it("save prompt appears inline only after a success moment, saves on accept", async () => {
    const { SaveToolPrompt } = await import("./SaveToolPrompt");
    const { ENGAGED_EVENT } = await import("@/lib/retention");
    const { container } = render(<SaveToolPrompt slug="emi-calculator" toolName="EMI Calculator" />);
    expect(screen.queryByText(/save this tool for next time/i)).toBeNull();
    fireEvent(window, new CustomEvent(ENGAGED_EVENT));
    expect(await screen.findByText(/save this tool for next time/i)).toBeInTheDocument();
    // No popup mechanics: no dialog role, no fixed positioning.
    expect(container.querySelector("[role='dialog']")).toBeNull();
    expect(container.innerHTML).not.toMatch(/fixed|inset-0|z-50/);
    fireEvent.click(screen.getByRole("button", { name: /save tool: emi calculator/i }));
    expect(await screen.findByText(/saved — find it under/i)).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(FAVOURITES_KEY)!)).toEqual(["emi-calculator"]);
  });

  it("save prompt dismissal is remembered and suppresses re-show", async () => {
    const { SaveToolPrompt } = await import("./SaveToolPrompt");
    const { ENGAGED_EVENT, SAVE_PROMPT_KEY } = await import("@/lib/retention");
    render(<SaveToolPrompt slug="gst-calculator" toolName="GST Calculator" />);
    fireEvent(window, new CustomEvent(ENGAGED_EVENT));
    fireEvent.click(await screen.findByRole("button", { name: /not now/i }));
    expect(screen.queryByText(/save this tool for next time/i)).toBeNull();
    const state = JSON.parse(window.localStorage.getItem(SAVE_PROMPT_KEY)!);
    expect(state["gst-calculator"].dismissedAt).toBeGreaterThan(0);
    fireEvent(window, new CustomEvent(ENGAGED_EVENT));
    expect(screen.queryByText(/save this tool for next time/i)).toBeNull();
  });

  it("save prompt never shows for an existing favourite", async () => {
    const { SaveToolPrompt } = await import("./SaveToolPrompt");
    const { ENGAGED_EVENT } = await import("@/lib/retention");
    window.localStorage.setItem(FAVOURITES_KEY, JSON.stringify(["emi-calculator"]));
    render(<SaveToolPrompt slug="emi-calculator" toolName="EMI Calculator" />);
    fireEvent(window, new CustomEvent(ENGAGED_EVENT));
    expect(screen.queryByText(/save this tool for next time/i)).toBeNull();
  });

  it("star hint shows once, dismisses permanently, hides after first favourite", async () => {
    const { StarHint } = await import("./StarHint");
    const { STAR_HINT_SEEN_KEY } = await import("@/lib/retention");
    const { unmount } = render(<StarHint />);
    expect(await screen.findByText(/tap the star to save/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /dismiss hint/i }));
    expect(screen.queryByText(/tap the star to save/i)).toBeNull();
    expect(window.localStorage.getItem(STAR_HINT_SEEN_KEY)).toBe("1");
    unmount();
    render(<StarHint />);
    expect(screen.queryByText(/tap the star to save/i)).toBeNull();
  });

  it("next-step cards link the workflow chain with reasons, Hindi aware", async () => {
    const { NextStepCards } = await import("./NextStepCards");
    render(<NextStepCards currentSlug="salary-calculator" />);
    expect(screen.getByRole("heading", { name: "Next step" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /rent receipt/i })).toHaveAttribute(
      "href",
      "/tools/rent-receipt-generator",
    );
    expect(screen.getByText(/rent receipts for hra proof/i)).toBeInTheDocument();
  });

  it("compact Your tools on a tool page excludes the current tool", () => {
    window.localStorage.setItem(FAVOURITES_KEY, JSON.stringify(["emi-calculator", "sip-calculator"]));
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(["emi-calculator", "gst-calculator"]));
    render(<RetentionSection excludeSlug="emi-calculator" compact withContainer={false} />);
    expect(screen.getByRole("heading", { name: "Your tools" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /emi calculator/i })).toBeNull();
    expect(screen.getByRole("link", { name: /sip calculator/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /gst calculator/i })).toBeInTheDocument();
  });
});
