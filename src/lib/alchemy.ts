import { JsonRpcProvider, formatEther } from "ethers";
import { ChainConfig, Transaction } from "@/types/transaction";
import { getChainById } from "./chains";

const providerCache = new Map<number, JsonRpcProvider>();

export const getProvider = (chain: ChainConfig): JsonRpcProvider => {
  if (!providerCache.has(chain.chainId)) {
    const provider = new JsonRpcProvider(chain.rpcUrl);
    providerCache.set(chain.chainId, provider);
  }
  return providerCache.get(chain.chainId)!;
};

export const fetchTransactionHistory = async (
  address: string,
  chain: ChainConfig,
  limit: number = 10
): Promise<Transaction[]> => {
  const provider = getProvider(chain);

  try {
    const currentBlock = await provider.getBlockNumber();
    const transactions: Transaction[] = [];

    // We'll scan recent blocks to find transactions
    // This is a simplified approach - in production, you'd use Alchemy's enhanced APIs
    const blocksToScan = 1000; // Scan last 1000 blocks
    const startBlock = Math.max(0, currentBlock - blocksToScan);

    // Use alchemy_getAssetTransfers for better results
    const response = await fetch(chain.rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "alchemy_getAssetTransfers",
        params: [
          {
            fromBlock: `0x${startBlock.toString(16)}`,
            toBlock: "latest",
            fromAddress: address,
            category: ["external"],
            maxCount: `0x${Math.ceil(limit / 2).toString(16)}`,
            order: "desc",
          },
        ],
      }),
    });

    const sentData = await response.json();

    // Also fetch received transactions
    const receivedResponse = await fetch(chain.rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "alchemy_getAssetTransfers",
        params: [
          {
            fromBlock: `0x${startBlock.toString(16)}`,
            toBlock: "latest",
            toAddress: address,
            category: ["external"],
            maxCount: `0x${Math.ceil(limit / 2).toString(16)}`,
            order: "desc",
          },
        ],
      }),
    });

    const receivedData = await receivedResponse.json();

    const processTransfer = async (
      transfer: any,
      type: "sent" | "received"
    ): Promise<Transaction | null> => {
      try {
        const block = await provider.getBlock(parseInt(transfer.blockNum, 16));
        const receipt = await provider.getTransactionReceipt(transfer.hash);

        let status: "pending" | "confirmed" | "failed" = "confirmed";
        if (!receipt) {
          status = "pending";
        } else if (receipt.status === 0) {
          status = "failed";
        }

        return {
          hash: transfer.hash,
          from: transfer.from,
          to: transfer.to || "",
          value: transfer.value?.toString() || "0",
          valueInUsd: null,
          timestamp: block?.timestamp || Math.floor(Date.now() / 1000),
          blockNumber: parseInt(transfer.blockNum, 16),
          status,
          type,
          chainId: chain.chainId,
          chainName: chain.name,
          nativeToken: chain.nativeTokenSymbol,
          gasUsed: receipt?.gasUsed?.toString(),
          gasPrice: receipt?.gasPrice?.toString(),
        };
      } catch (error) {
        console.error("Error processing transfer:", error);
        return null;
      }
    };

    const sentTransfers = sentData.result?.transfers || [];
    const receivedTransfers = receivedData.result?.transfers || [];

    const allTransfers = [
      ...sentTransfers.map((t: any) => ({ ...t, _type: "sent" as const })),
      ...receivedTransfers.map((t: any) => ({
        ...t,
        _type: "received" as const,
      })),
    ];

    // Process transfers in parallel
    const processedTransactions = await Promise.all(
      allTransfers.slice(0, limit).map((t: any) => processTransfer(t, t._type))
    );

    return processedTransactions
      .filter((tx): tx is Transaction => tx !== null)
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
  } catch (error) {
    console.error("Error fetching transactions:", error);
    throw new Error(`Failed to fetch transactions for ${chain.name}`);
  }
};

export const fetchMultiChainTransactions = async (
  address: string,
  chains: ChainConfig[],
  limitPerChain: number = 10
): Promise<Transaction[]> => {
  // Parallel fetching for better performance
  const results = await Promise.allSettled(
    chains.map((chain) =>
      fetchTransactionHistory(address, chain, limitPerChain)
    )
  );

  const allTransactions: Transaction[] = [];

  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      allTransactions.push(...result.value);
    } else {
      console.error(
        `Failed to fetch from ${chains[index].name}:`,
        result.reason
      );
    }
  });

  // Sort all transactions by timestamp (newest first)
  return allTransactions.sort((a, b) => b.timestamp - a.timestamp);
};
