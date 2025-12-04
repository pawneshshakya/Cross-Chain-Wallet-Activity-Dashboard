import { useState } from "react";
import { Wallet, TrendingUp, Layers } from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { useTransactions } from "@/hooks/useTransactions";
import { ChainFilter } from "./ChainFilter";
import { TransactionList } from "./TransactionList";
import { ErrorBanner } from "./ErrorBanner";
import { SUPPORTED_CHAINS, getChainById } from "@/lib/chains";
import { cn } from "@/lib/utils";

export function Dashboard() {
  const {
    address,
    isConnected,
    selectedChainId,
    error: walletError,
    clearError: clearWalletError,
    connect,
  } = useWallet();
  const [showAllChains, setShowAllChains] = useState(false);

  const {
    transactions,
    isLoading,
    error: txError,
    lastFetched,
    refresh,
    clearError: clearTxError,
  } = useTransactions(
    isConnected ? address : null,
    showAllChains ? null : selectedChainId,
    showAllChains
  );

  // Calculate stats
  const totalTransactions = transactions.length;
  const totalValue = transactions.reduce(
    (sum, tx) => sum + (tx.valueInUsd || 0),
    0
  );
  const uniqueChains = new Set(transactions.map((tx) => tx.chainId)).size;

  if (!isConnected) {
    return (
      <div className="container py-16">
        <div className="mx-auto max-w-md text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-primary animate-pulse-glow">
            <Wallet className="h-10 w-10 text-primary-foreground" />
          </div>
          <h2 className="text-2xl font-bold">Connect Your Wallet</h2>
          <p className="mt-2 text-muted-foreground">
            Connect your MetaMask wallet to view your cross-chain transaction
            activity across Ethereum, Polygon, and Arbitrum.
          </p>
          <button
            onClick={connect}
            className={cn(
              "mt-6 inline-flex items-center gap-2 rounded-lg px-6 py-3 font-medium transition-all duration-200",
              "bg-gradient-primary text-primary-foreground shadow-glow",
              "hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
            )}
          >
            <Wallet className="h-5 w-5" />
            Connect MetaMask
          </button>

          <div className="mt-8 grid grid-cols-3 gap-4 text-center">
            {SUPPORTED_CHAINS.map((chain) => (
              <div
                key={chain.chainId}
                className="rounded-lg border border-border bg-card p-3"
              >
                <span className="text-2xl" style={{ color: chain.color }}>
                  {chain.icon}
                </span>
                <p className="mt-1 text-sm font-medium">{chain.name}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-6 space-y-6">
      {/* Wallet error */}
      {walletError && (
        <ErrorBanner message={walletError} onDismiss={clearWalletError} />
      )}

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Volume</p>
              <p className="text-xl font-bold">
                $
                {totalValue.toLocaleString("en-US", {
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
              <Layers className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Transactions</p>
              <p className="text-xl font-bold">{totalTransactions}</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
              <Wallet className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Chains</p>
              <p className="text-xl font-bold">{uniqueChains}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-lg border border-border bg-card p-4">
        <ChainFilter
          showAllChains={showAllChains}
          onToggleAllChains={setShowAllChains}
        />
      </div>

      {/* Transaction list */}
      <TransactionList
        transactions={transactions}
        isLoading={isLoading}
        error={txError}
        lastFetched={lastFetched}
        onRefresh={refresh}
        onClearError={clearTxError}
      />
    </div>
  );
}
