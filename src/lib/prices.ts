interface PriceCache {
  price: number;
  timestamp: number;
}

const priceCache = new Map<string, PriceCache>();
const CACHE_TTL = 60 * 1000; // 1 minute cache

export const fetchTokenPrice = async (coingeckoId: string): Promise<number> => {
  const cached = priceCache.get(coingeckoId);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.price;
  }

  try {
    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${coingeckoId}&vs_currencies=usd`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch price");
    }

    const data = await response.json();
    const price = data[coingeckoId]?.usd || 0;

    priceCache.set(coingeckoId, {
      price,
      timestamp: Date.now(),
    });

    return price;
  } catch (error) {
    console.error(`Error fetching price for ${coingeckoId}:`, error);
    // Return cached price if available, even if expired
    return cached?.price || 0;
  }
};

export const calculateUsdValue = (
  tokenAmount: string | number,
  priceUsd: number
): number => {
  const amount =
    typeof tokenAmount === "string" ? parseFloat(tokenAmount) : tokenAmount;
  return amount * priceUsd;
};

export const formatUsd = (value: number): string => {
  if (value < 0.01) {
    return "< $0.01";
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export const formatTokenAmount = (
  value: string | number,
  decimals: number = 4
): string => {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (num === 0) return "0";
  if (num < 0.0001) return "< 0.0001";
  return num.toFixed(decimals).replace(/\.?0+$/, "");
};
