import { useState, useEffect, useCallback, useRef } from "react";
import {
  Transaction,
  TransactionsState,
  ChainConfig,
} from "@/types/transaction";
import {
  fetchTransactionHistory,
  fetchMultiChainTransactions,
} from "@/lib/alchemy";
import { fetchTokenPrice, calculateUsdValue } from "@/lib/prices";
import { getChainById, SUPPORTED_CHAINS } from "@/lib/chains";

interface TransactionCache {
  transactions: Transaction[];
  timestamp: number;
}

const CACHE_TTL = 30 * 1000; // 30 seconds cache
const transactionCache = new Map<string, TransactionCache>();

export function useTransactions(
  address: string | null,
  chainId: number | null,
  allChains: boolean = false
) {
  const [state, setState] = useState<TransactionsState>({
    transactions: [],
    isLoading: false,
    error: null,
    lastFetched: null,
  });

  const abortControllerRef = useRef<AbortController | null>(null);

  const getCacheKey = useCallback(() => {
    if (!address) return null;
    return allChains ? `${address}-all` : `${address}-${chainId}`;
  }, [address, chainId, allChains]);

  const enrichWithUsdValues = useCallback(
    async (transactions: Transaction[]): Promise<Transaction[]> => {
      const pricePromises = new Map<string, Promise<number>>();

      // Fetch prices for all unique coingecko IDs
      transactions.forEach((tx) => {
        const chain = getChainById(tx.chainId);
        if (chain && !pricePromises.has(chain.coingeckoId)) {
          pricePromises.set(
            chain.coingeckoId,
            fetchTokenPrice(chain.coingeckoId)
          );
        }
      });

      const prices = new Map<string, number>();
      await Promise.all(
        Array.from(pricePromises.entries()).map(async ([id, promise]) => {
          const price = await promise;
          prices.set(id, price);
        })
      );

      return transactions.map((tx) => {
        const chain = getChainById(tx.chainId);
        if (!chain) return tx;

        const price = prices.get(chain.coingeckoId) || 0;
        const valueInUsd = calculateUsdValue(tx.value, price);

        return { ...tx, valueInUsd };
      });
    },
    []
  );

  const fetchTransactions = useCallback(async () => {
    if (!address) {
      setState((prev) => ({ ...prev, transactions: [], error: null }));
      return;
    }

    const cacheKey = getCacheKey();
    if (cacheKey) {
      const cached = transactionCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        setState({
          transactions: cached.transactions,
          isLoading: false,
          error: null,
          lastFetched: cached.timestamp,
        });
        return;
      }
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      let transactions: Transaction[];

      if (allChains) {
        transactions = await fetchMultiChainTransactions(
          address,
          SUPPORTED_CHAINS,
          10
        );
      } else {
        const chain = chainId ? getChainById(chainId) : SUPPORTED_CHAINS[0];
        if (!chain) {
          throw new Error("Invalid chain selected");
        }
        transactions = await fetchTransactionHistory(address, chain, 10);
      }

      // Enrich with USD values
      const enrichedTransactions = await enrichWithUsdValues(transactions);

      // Update cache
      if (cacheKey) {
        transactionCache.set(cacheKey, {
          transactions: enrichedTransactions,
          timestamp: Date.now(),
        });
      }

      setState({
        transactions: enrichedTransactions,
        isLoading: false,
        error: null,
        lastFetched: Date.now(),
      });
    } catch (error: any) {
      // Don't update state if request was aborted
      if (error.name === "AbortError") return;

      let errorMessage = "Failed to fetch transactions";

      if (error.message?.includes("429")) {
        errorMessage =
          "Rate limited by RPC provider. Please try again in a moment.";
      } else if (error.message?.includes("network")) {
        errorMessage = "Network error. Please check your connection.";
      } else if (error.message) {
        errorMessage = error.message;
      }

      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
    }
  }, [address, chainId, allChains, getCacheKey, enrichWithUsdValues]);

  const refresh = useCallback(() => {
    // Clear cache for this key
    const cacheKey = getCacheKey();
    if (cacheKey) {
      transactionCache.delete(cacheKey);
    }
    fetchTransactions();
  }, [getCacheKey, fetchTransactions]);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  // Fetch on mount and when dependencies change
  useEffect(() => {
    fetchTransactions();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchTransactions]);

  return {
    ...state,
    refresh,
    clearError,
  };
}
