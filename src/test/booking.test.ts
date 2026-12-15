import { describe, it, expect } from "vitest";
import { bookingSchema, fumigationEstimate } from "@/lib/booking";
describe("Illustrative fumigation estimates", () => {
  it("uses the disclosed sample rate", () =>
    expect(fumigationEstimate(100, "standard")).toBe(80000));
  it("enforces the disclosed minimum", () =>
    expect(fumigationEstimate(20, "standard")).toBe(60000));
  it("adds the disclosed heavy treatment uplift", () =>
    expect(fumigationEstimate(100, "heavy")).toBe(112000));
  it("rejects invalid property sizes", () => {
    for (const area of [NaN, Infinity, -1, 19, 1001])
      expect(() => fumigationEstimate(area, "standard")).toThrow();
  });
});
describe("Booking validation", () => {
  const valid = {
    name: "Test Visitor",
    phone: "+255 700 000 000",
    service: "Home cleaning",
    area: "Mikocheni",
    preferred_date: "2099-01-01",
    trap: "",
  };
  it("accepts a valid request", () => expect(bookingSchema.safeParse(valid).success).toBe(true));
  it("rejects invalid phone numbers", () =>
    expect(bookingSchema.safeParse({ ...valid, phone: "not a phone" }).success).toBe(false));
  it("rejects punctuation-only and short contact numbers", () => {
    for (const phone of ["---------", "12---34---"])
      expect(bookingSchema.safeParse({ ...valid, phone }).success).toBe(false);
  });
  it("rejects past and impossible dates", () => {
    for (const date of ["2000-01-01", "2099-02-30"])
      expect(bookingSchema.safeParse({ ...valid, preferred_date: date }).success).toBe(false);
  });
  it("rejects unknown services", () =>
    expect(bookingSchema.safeParse({ ...valid, service: "Unknown" }).success).toBe(false));
});
