import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useEffect,
  ReactNode,
} from "react";
import { BrowserProvider } from "ethers";
import { WalletState } from "@/types/transaction";
import {
  getChainById,
  toHexChainId,
  SUPPORTED_CHAINS,
  DEFAULT_CHAIN,
} from "@/lib/chains";
import { useLocalStorage } from "@/hooks/useLocalStorage";

// Types
type WalletAction =
  | { type: "CONNECT_START" }
  | { type: "CONNECT_SUCCESS"; payload: { address: string; chainId: number } }
  | { type: "CONNECT_ERROR"; payload: string }
  | { type: "DISCONNECT" }
  | { type: "CHAIN_CHANGED"; payload: number }
  | { type: "CLEAR_ERROR" };

interface WalletContextValue extends WalletState {
  connect: () => Promise<void>;
  disconnect: () => void;
  switchChain: (chainId: number) => Promise<void>;
  selectedChainId: number;
  setSelectedChainId: (chainId: number) => void;
  clearError: () => void;
}

// Initial state
const initialState: WalletState = {
  address: null,
  isConnected: false,
  isConnecting: false,
  chainId: null,
  error: null,
};

// Reducer
function walletReducer(state: WalletState, action: WalletAction): WalletState {
  switch (action.type) {
    case "CONNECT_START":
      return { ...state, isConnecting: true, error: null };
    case "CONNECT_SUCCESS":
      return {
        ...state,
        isConnecting: false,
        isConnected: true,
        address: action.payload.address,
        chainId: action.payload.chainId,
        error: null,
      };
    case "CONNECT_ERROR":
      return {
        ...state,
        isConnecting: false,
        isConnected: false,
        error: action.payload,
      };
    case "DISCONNECT":
      return { ...initialState };
    case "CHAIN_CHANGED":
      return { ...state, chainId: action.payload };
    case "CLEAR_ERROR":
      return { ...state, error: null };
    default:
      return state;
  }
}

// Context
const WalletContext = createContext<WalletContextValue | undefined>(undefined);

// Provider
interface WalletProviderProps {
  children: ReactNode;
}

export function WalletProvider({ children }: WalletProviderProps) {
  const [state, dispatch] = useReducer(walletReducer, initialState);
  const [selectedChainId, setSelectedChainId] = useLocalStorage<number>(
    "selectedChainId",
    DEFAULT_CHAIN.chainId
  );

  // Check if MetaMask is installed
  const getEthereum = useCallback(() => {
    if (typeof window !== "undefined") {
      const eth = (window as any).ethereum;
      if (eth) return eth;
    }
    return null;
  }, []);

  // Connect wallet
  const connect = useCallback(async () => {
    const ethereum = getEthereum();

    if (!ethereum) {
      dispatch({
        type: "CONNECT_ERROR",
        payload:
          "MetaMask is not installed. Please install MetaMask to continue.",
      });
      return;
    }

    dispatch({ type: "CONNECT_START" });

    try {
      const provider = new BrowserProvider(ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);

      if (!accounts || accounts.length === 0) {
        throw new Error("No accounts found");
      }

      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);

      dispatch({
        type: "CONNECT_SUCCESS",
        payload: { address: accounts[0], chainId },
      });
    } catch (error: any) {
      let errorMessage = "Failed to connect wallet";

      if (error.code === 4001) {
        errorMessage =
          "Connection rejected. Please approve the connection in MetaMask.";
      } else if (error.code === -32002) {
        errorMessage = "Connection request pending. Please check MetaMask.";
      } else if (error.message) {
        errorMessage = error.message;
      }

      dispatch({ type: "CONNECT_ERROR", payload: errorMessage });
    }
  }, [getEthereum]);

  // Disconnect wallet
  const disconnect = useCallback(() => {
    dispatch({ type: "DISCONNECT" });
  }, []);

  // Switch chain
  const switchChain = useCallback(
    async (chainId: number) => {
      const ethereum = getEthereum();

      if (!ethereum) {
        dispatch({
          type: "CONNECT_ERROR",
          payload: "MetaMask is not installed",
        });
        return;
      }

      const chain = getChainById(chainId);
      if (!chain) {
        dispatch({
          type: "CONNECT_ERROR",
          payload: "Unsupported chain",
        });
        return;
      }

      try {
        await ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: toHexChainId(chainId) }],
        });
        setSelectedChainId(chainId);
      } catch (error: any) {
        // Chain not added to MetaMask, try to add it
        if (error.code === 4902) {
          try {
            await ethereum.request({
              method: "wallet_addEthereumChain",
              params: [
                {
                  chainId: toHexChainId(chainId),
                  chainName: chain.name,
                  nativeCurrency: {
                    name: chain.nativeToken,
                    symbol: chain.nativeTokenSymbol,
                    decimals: 18,
                  },
                  rpcUrls: [chain.rpcUrl],
                  blockExplorerUrls: [chain.explorerUrl],
                },
              ],
            });
            setSelectedChainId(chainId);
          } catch (addError: any) {
            dispatch({
              type: "CONNECT_ERROR",
              payload: `Failed to add ${chain.name} network to MetaMask`,
            });
          }
        } else if (error.code === 4001) {
          dispatch({
            type: "CONNECT_ERROR",
            payload: "Network switch rejected by user",
          });
        } else {
          dispatch({
            type: "CONNECT_ERROR",
            payload: `Failed to switch to ${chain.name}`,
          });
        }
      }
    },
    [getEthereum, setSelectedChainId]
  );

  // Clear error
  const clearError = useCallback(() => {
    dispatch({ type: "CLEAR_ERROR" });
  }, []);

  // Listen for account and chain changes
  useEffect(() => {
    const ethereum = getEthereum();
    if (!ethereum) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        dispatch({ type: "DISCONNECT" });
      } else if (state.isConnected) {
        dispatch({
          type: "CONNECT_SUCCESS",
          payload: {
            address: accounts[0],
            chainId: state.chainId || DEFAULT_CHAIN.chainId,
          },
        });
      }
    };

    const handleChainChanged = (chainIdHex: string) => {
      const chainId = parseInt(chainIdHex, 16);
      dispatch({ type: "CHAIN_CHANGED", payload: chainId });
    };

    ethereum.on("accountsChanged", handleAccountsChanged);
    ethereum.on("chainChanged", handleChainChanged);

    return () => {
      ethereum.removeListener("accountsChanged", handleAccountsChanged);
      ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [getEthereum, state.isConnected, state.chainId]);

  const value: WalletContextValue = {
    ...state,
    connect,
    disconnect,
    switchChain,
    selectedChainId,
    setSelectedChainId,
    clearError,
  };

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}

// Hook
export function useWallet(): WalletContextValue {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
}
