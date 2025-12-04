import { ChainConfig } from "@/types/transaction";

export const SUPPORTED_CHAINS: ChainConfig[] = [
  {
    chainId: 1,
    name: "Ethereum",
    shortName: "ETH",
    nativeToken: "Ether",
    nativeTokenSymbol: "ETH",
    rpcUrl:
      import.meta.env.VITE_ALCHEMY_ETHEREUM_RPC_URL ||
      "https://eth-mainnet.g.alchemy.com/v2/demo",
    explorerUrl: "https://etherscan.io",
    coingeckoId: "ethereum",
    icon: "⟠",
    color: "#627EEA",
  },
  {
    chainId: 137,
    name: "Polygon",
    shortName: "MATIC",
    nativeToken: "MATIC",
    nativeTokenSymbol: "MATIC",
    rpcUrl:
      import.meta.env.VITE_ALCHEMY_POLYGON_RPC_URL ||
      "https://polygon-mainnet.g.alchemy.com/v2/demo",
    explorerUrl: "https://polygonscan.com",
    coingeckoId: "matic-network",
    icon: "⬡",
    color: "#8247E5",
  },
  {
    chainId: 42161,
    name: "Arbitrum",
    shortName: "ARB",
    nativeToken: "Ether",
    nativeTokenSymbol: "ETH",
    rpcUrl:
      import.meta.env.VITE_ALCHEMY_ARBITRUM_RPC_URL ||
      "https://arb-mainnet.g.alchemy.com/v2/demo",
    explorerUrl: "https://arbiscan.io",
    coingeckoId: "ethereum",
    icon: "🔵",
    color: "#28A0F0",
  },
];

export const getChainById = (chainId: number): ChainConfig | undefined => {
  return SUPPORTED_CHAINS.find((chain) => chain.chainId === chainId);
};

export const getChainByName = (name: string): ChainConfig | undefined => {
  return SUPPORTED_CHAINS.find(
    (chain) => chain.name.toLowerCase() === name.toLowerCase()
  );
};

export const toHexChainId = (chainId: number): string => {
  return `0x${chainId.toString(16)}`;
};

export const DEFAULT_CHAIN = SUPPORTED_CHAINS[0];
