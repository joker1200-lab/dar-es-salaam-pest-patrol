import { describe, expect, it } from "vitest";
import { validateLiveUpgrade } from "@/lib/live-relay.server";

describe("Voice origin checks", () => {
  function request(origin?: string) {
    return new Request("https://example.com/api/live", {
      headers: { upgrade: "websocket", ...(origin ? { origin } : {}) },
    });
  }
  it("accepts only the app origin on the hosted voice handler", () => {
    expect(validateLiveUpgrade(request("https://example.com"))).toBeNull();
    expect(validateLiveUpgrade(request("https://other.example"))?.status).toBe(403);
    expect(validateLiveUpgrade(request("https://example.com:8080"))?.status).toBe(403);
    expect(validateLiveUpgrade(request())?.status).toBe(403);
  });
  it("permits missing origins only in the preview adapter", () => {
    expect(validateLiveUpgrade(request(), { allowMissingOrigin: true })).toBeNull();
    expect(
      validateLiveUpgrade(request("https://other.example"), { allowMissingOrigin: true })?.status,
    ).toBe(403);
  });
  it("requires a WebSocket upgrade", () => {
    expect(
      validateLiveUpgrade(
        new Request("https://example.com/api/live", { headers: { origin: "https://example.com" } }),
      )?.status,
    ).toBe(426);
  });
});
