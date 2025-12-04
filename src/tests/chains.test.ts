import { describe, it, expect } from "vitest";
import {
  SUPPORTED_CHAINS,
  getChainById,
  getChainByName,
  toHexChainId,
  DEFAULT_CHAIN,
} from "@/lib/chains";

describe("Chain utilities", () => {
  describe("SUPPORTED_CHAINS", () => {
    it("contains expected chains", () => {
      expect(SUPPORTED_CHAINS).toHaveLength(3);
      expect(SUPPORTED_CHAINS.map((c) => c.name)).toContain("Ethereum");
      expect(SUPPORTED_CHAINS.map((c) => c.name)).toContain("Polygon");
      expect(SUPPORTED_CHAINS.map((c) => c.name)).toContain("Arbitrum");
    });

    it("has all required properties for each chain", () => {
      SUPPORTED_CHAINS.forEach((chain) => {
        expect(chain).toHaveProperty("chainId");
        expect(chain).toHaveProperty("name");
        expect(chain).toHaveProperty("nativeToken");
        expect(chain).toHaveProperty("rpcUrl");
        expect(chain).toHaveProperty("explorerUrl");
        expect(chain).toHaveProperty("coingeckoId");
      });
    });
  });

  describe("getChainById", () => {
    it("returns correct chain for valid chainId", () => {
      const ethereum = getChainById(1);
      expect(ethereum?.name).toBe("Ethereum");

      const polygon = getChainById(137);
      expect(polygon?.name).toBe("Polygon");

      const arbitrum = getChainById(42161);
      expect(arbitrum?.name).toBe("Arbitrum");
    });

    it("returns undefined for invalid chainId", () => {
      expect(getChainById(999)).toBeUndefined();
      expect(getChainById(0)).toBeUndefined();
    });
  });

  describe("getChainByName", () => {
    it("returns correct chain for valid name", () => {
      expect(getChainByName("Ethereum")?.chainId).toBe(1);
      expect(getChainByName("ethereum")?.chainId).toBe(1);
      expect(getChainByName("ETHEREUM")?.chainId).toBe(1);
    });

    it("returns undefined for invalid name", () => {
      expect(getChainByName("InvalidChain")).toBeUndefined();
    });
  });

  describe("toHexChainId", () => {
    it("converts chainId to hex correctly", () => {
      expect(toHexChainId(1)).toBe("0x1");
      expect(toHexChainId(137)).toBe("0x89");
      expect(toHexChainId(42161)).toBe("0xa4b1");
    });
  });

  describe("DEFAULT_CHAIN", () => {
    it("is Ethereum", () => {
      expect(DEFAULT_CHAIN.name).toBe("Ethereum");
      expect(DEFAULT_CHAIN.chainId).toBe(1);
    });
  });
});
