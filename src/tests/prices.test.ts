import { describe, it, expect } from "vitest";
import { calculateUsdValue, formatUsd, formatTokenAmount } from "@/lib/prices";

describe("Price utilities", () => {
  describe("calculateUsdValue", () => {
    it("calculates USD value correctly", () => {
      expect(calculateUsdValue(1, 2000)).toBe(2000);
      expect(calculateUsdValue("1.5", 2000)).toBe(3000);
      expect(calculateUsdValue(0.5, 1000)).toBe(500);
    });

    it("handles zero values", () => {
      expect(calculateUsdValue(0, 2000)).toBe(0);
      expect(calculateUsdValue(1, 0)).toBe(0);
    });

    it("handles string input", () => {
      expect(calculateUsdValue("2.5", 100)).toBe(250);
    });
  });

  describe("formatUsd", () => {
    it("formats USD values correctly", () => {
      expect(formatUsd(1000)).toBe("$1,000.00");
      expect(formatUsd(1234.56)).toBe("$1,234.56");
      expect(formatUsd(0.5)).toBe("$0.50");
    });

    it('shows "< $0.01" for very small values', () => {
      expect(formatUsd(0.001)).toBe("< $0.01");
      expect(formatUsd(0.009)).toBe("< $0.01");
    });
  });

  describe("formatTokenAmount", () => {
    it("formats token amounts correctly", () => {
      expect(formatTokenAmount(1.5)).toBe("1.5");
      expect(formatTokenAmount("2.0000")).toBe("2");
      expect(formatTokenAmount(0.123456)).toBe("0.1235");
    });

    it("handles zero", () => {
      expect(formatTokenAmount(0)).toBe("0");
    });

    it('shows "< 0.0001" for very small values', () => {
      expect(formatTokenAmount(0.00001)).toBe("< 0.0001");
    });

    it("respects custom decimals", () => {
      expect(formatTokenAmount(1.123456, 2)).toBe("1.12");
      expect(formatTokenAmount(1.123456, 6)).toBe("1.123456");
    });
  });
});
