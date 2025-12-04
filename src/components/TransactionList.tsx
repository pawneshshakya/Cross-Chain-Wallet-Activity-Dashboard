import { Inbox, RefreshCw } from "lucide-react";
import { Transaction } from "@/types/transaction";
import { TransactionItem } from "./TransactionItem";
import { TransactionListSkeleton } from "./Loader";
import { ErrorBanner } from "./ErrorBanner";
import { cn } from "@/lib/utils";

interface TransactionListProps {
  transactions: Transaction[];
  isLoading: boolean;
  error: string | null;
  lastFetched: number | null;
  onRefresh: () => void;
  onClearError: () => void;
}

export function TransactionList({
  transactions,
  isLoading,
  error,
  lastFetched,
  onRefresh,
  onClearError,
}: TransactionListProps) {
  const formatLastFetched = () => {
    if (!lastFetched) return null;
    const date = new Date(lastFetched);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Recent Transactions</h2>
          {lastFetched && (
            <p className="text-xs text-muted-foreground">
              Last updated: {formatLastFetched()}
            </p>
          )}
        </div>
        <button
          onClick={onRefresh}
          disabled={isLoading}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200",
            "border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
          Refresh
        </button>
      </div>

      {/* Error state */}
      {error && (
        <ErrorBanner
          message={error}
          onDismiss={onClearError}
          onRetry={onRefresh}
        />
      )}

      {/* Loading state */}
      {isLoading && transactions.length === 0 && (
        <TransactionListSkeleton count={5} />
      )}

      {/* Empty state */}
      {!isLoading && !error && transactions.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-12 px-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <Inbox className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="mt-4 font-medium">No transactions found</h3>
          <p className="mt-1 text-center text-sm text-muted-foreground">
            No recent transactions were found for this address on the selected
            chain(s).
          </p>
        </div>
      )}

      {/* Transaction list */}
      {transactions.length > 0 && (
        <div className="space-y-3">
          {transactions.map((tx) => (
            <TransactionItem
              key={`${tx.hash}-${tx.chainId}`}
              transaction={tx}
            />
          ))}
        </div>
      )}
    </div>
  );
}
