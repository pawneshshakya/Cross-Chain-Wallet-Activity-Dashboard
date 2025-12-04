export interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  valueInUsd: number | null;
  timestamp: number;
  blockNumber: number;
  status: "pending" | "confirmed" | "failed";
  type: "sent" | "received";
  chainId: number;
  chainName: string;
  nativeToken: string;
  gasUsed?: string;
  gasPrice?: string;
}

export interface ChainConfig {
  chainId: number;
  name: string;
  shortName: string;
  nativeToken: string;
  nativeTokenSymbol: string;
  rpcUrl: string;
  explorerUrl: string;
  coingeckoId: string;
  icon: string;
  color: string;
}

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  chainId: number | null;
  error: string | null;
}

export interface TransactionsState {
  transactions: Transaction[];
  isLoading: boolean;
  error: string | null;
  lastFetched: number | null;
}

export type Theme = "light" | "dark";
