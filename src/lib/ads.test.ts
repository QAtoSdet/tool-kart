import { describe, expect, it } from "vitest";
import { adsTxtBody } from "./ads";

describe("adsTxtBody", () => {
  it("builds the Google DIRECT line from a ca-pub client ID", () => {
    expect(adsTxtBody("ca-pub-1234567890123456")).toBe(
      "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n",
    );
  });

  it("returns null when the client is missing or malformed", () => {
    expect(adsTxtBody("")).toBeNull();
    expect(adsTxtBody("pub-1234567890123456")).toBeNull();
    expect(adsTxtBody("ca-pub-12")).toBeNull();
    expect(adsTxtBody("ca-pub-1234567890123456\ngoogle.com, evil")).toBeNull();
  });
});
