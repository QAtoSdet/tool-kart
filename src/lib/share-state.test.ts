import { describe, expect, it } from "vitest";
import { enumParam, numericParam } from "./share-state";

describe("share-state param parsing", () => {
  const params = new URLSearchParams("amt=1180&rate=abc&mode=remove&empty=&neg=-5");
  it("accepts numeric strings only", () => {
    expect(numericParam(params, "amt")).toBe("1180");
    expect(numericParam(params, "neg")).toBe("-5");
    expect(numericParam(params, "rate")).toBeUndefined();
    expect(numericParam(params, "empty")).toBeUndefined();
    expect(numericParam(params, "missing")).toBeUndefined();
  });
  it("accepts only allow-listed enum values", () => {
    expect(enumParam(params, "mode", ["add", "remove"])).toBe("remove");
    expect(enumParam(params, "amt", ["add", "remove"])).toBeUndefined();
  });
});
