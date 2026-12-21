import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Base64Tool, JsonFormatter, UrlTool } from "./DevTools";
import { HI_DEV_LABELS } from "@/lib/dev-labels-hi";
import { getAvailableTools } from "@/lib/tools";
import { getAllRoutes } from "@/lib/routes";
import { getHubBySlug } from "@/lib/categories";

describe("developer tools batch (21 Dec 2026)", () => {
  it("44 tools, developer hub, sitemap 167 with the seven new URLs", () => {
    expect(getAvailableTools()).toHaveLength(44);
    expect(getHubBySlug("developer-tools")?.category).toBe("Developer");
    const routes = getAllRoutes();
    expect(routes).toHaveLength(167);
    expect(new Set(routes).size).toBe(167);
    for (const url of [
      "/developer-tools",
      "/tools/json-formatter",
      "/hi/tools/json-formatter",
      "/tools/base64-encode-decode",
      "/hi/tools/base64-encode-decode",
      "/tools/url-encode-decode",
      "/hi/tools/url-encode-decode",
    ]) {
      expect(routes).toContain(url);
    }
  });

  it("JSON formatter validates, formats and pinpoints errors", () => {
    render(<JsonFormatter />);
    const input = screen.getByLabelText(/Input \(JSON\)/);
    fireEvent.change(input, { target: { value: '{"b":1,"a":2}' } });
    expect(screen.getByText(/Valid JSON/)).toBeInTheDocument();
    expect((screen.getByLabelText("Output") as HTMLTextAreaElement).value).toContain('"b": 1');
    fireEvent.change(input, { target: { value: '{\n"a": 1,\n}' } });
    expect(screen.getByRole("alert").textContent).toMatch(/line 3, column/);
  });

  it("Base64 round-trips Hindi in the UI", () => {
    render(<Base64Tool />);
    fireEvent.change(screen.getByLabelText(/Input \(text\)/), { target: { value: "नमस्ते" } });
    fireEvent.click(screen.getByRole("button", { name: /Encode/ }));
    const b64 = (screen.getByLabelText("Base64") as HTMLTextAreaElement).value;
    expect(b64.length).toBeGreaterThan(0);
    fireEvent.change(screen.getByLabelText(/Input \(text\)/), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: /← Decode/ }));
    expect((screen.getByLabelText(/Input \(text\)/) as HTMLTextAreaElement).value).toBe("नमस्ते");
  });

  it("URL tool encodes and parses query into a table", () => {
    render(<UrlTool />);
    const input = screen.getByLabelText(/Input \(URL/);
    fireEvent.change(input, { target: { value: "https://example.com/search?q=hindi+gane&lang=hi" } });
    fireEvent.click(screen.getByRole("button", { name: /Query parameters/ }));
    expect((screen.getByLabelText("Key 1") as HTMLInputElement).value).toBe("q");
    expect((screen.getByLabelText("Value 1") as HTMLInputElement).value).toBe("hindi gane");
    expect((screen.getByLabelText("Rebuilt URL") as HTMLTextAreaElement).value).toContain("q=hindi%20gane");
  });

  it("Hindi labels render", () => {
    render(<JsonFormatter labels={HI_DEV_LABELS} />);
    expect(screen.getByLabelText(/इनपुट \(JSON\)/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /उदाहरण डालें/ })).toBeInTheDocument();
  });
});
