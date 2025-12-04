import {
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  CheckCircle,
  XCircle,
  ExternalLink,
} from "lucide-react";
import { Transaction } from "@/types/transaction";
import { getChainById } from "@/lib/chains";
import { formatUsd, formatTokenAmount } from "@/lib/prices";
import { cn } from "@/lib/utils";

interface TransactionItemProps {
  transaction: Transaction;
}

export function TransactionItem({ transaction }: TransactionItemProps) {
  const chain = getChainById(transaction.chainId);
  const isSent = transaction.type === "sent";

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const shortenAddress = (addr: string) => {
    if (!addr) return "Contract";
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const getStatusIcon = () => {
    switch (transaction.status) {
      case "pending":
        return <Clock className="h-4 w-4 text-warning" />;
      case "confirmed":
        return <CheckCircle className="h-4 w-4 text-success" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-destructive" />;
    }
  };

  const getStatusText = () => {
    switch (transaction.status) {
      case "pending":
        return "Pending";
      case "confirmed":
        return "Confirmed";
      case "failed":
        return "Failed";
    }
  };

  const openExplorer = () => {
    if (chain) {
      window.open(`${chain.explorerUrl}/tx/${transaction.hash}`, "_blank");
    }
  };

  return (
    <div className="group animate-slide-up rounded-lg border border-border bg-card p-4 transition-all duration-200 hover:border-primary/30 hover:shadow-card">
      <div className="flex items-start justify-between gap-4">
        {/* Left side - Icon and details */}
        <div className="flex items-start gap-3 min-w-0 flex-1">
          {/* Transaction type icon */}
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
              isSent
                ? "bg-destructive/10 text-destructive"
                : "bg-success/10 text-success"
            )}
          >
            {isSent ? (
              <ArrowUpRight className="h-5 w-5" />
            ) : (
              <ArrowDownLeft className="h-5 w-5" />
            )}
          </div>

          {/* Transaction info */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-medium">
                {isSent ? "Sent" : "Received"}
              </span>
              {chain && (
                <span
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium"
                  style={{
                    backgroundColor: chain.color + "15",
                    color: chain.color,
                  }}
                >
                  {chain.icon} {chain.shortName}
                </span>
              )}
            </div>

            <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <span>{isSent ? "To:" : "From:"}</span>
              <span className="font-mono">
                {shortenAddress(isSent ? transaction.to : transaction.from)}
              </span>
            </div>

            <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
              {getStatusIcon()}
              <span>{getStatusText()}</span>
              <span>•</span>
              <span>{formatTimestamp(transaction.timestamp)}</span>
            </div>
          </div>
        </div>

        {/* Right side - Amount */}
        <div className="text-right shrink-0">
          <p
            className={cn(
              "font-semibold tabular-nums",
              isSent ? "text-destructive" : "text-success"
            )}
          >
            {isSent ? "-" : "+"}
            {formatTokenAmount(transaction.value)} {transaction.nativeToken}
          </p>
          {transaction.valueInUsd !== null && transaction.valueInUsd > 0 && (
            <p className="text-sm text-muted-foreground">
              {formatUsd(transaction.valueInUsd)}
            </p>
          )}
        </div>
      </div>

      {/* Explorer link - shown on hover */}
      <button
        onClick={openExplorer}
        className="mt-3 flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors opacity-0 group-hover:opacity-100"
      >
        <ExternalLink className="h-3 w-3" />
        View on Explorer
      </button>
    </div>
  );
}
