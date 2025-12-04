import {
  Wallet,
  LogOut,
  ChevronDown,
  Copy,
  ExternalLink,
  Check,
} from "lucide-react";
import { useState } from "react";
import { useWallet } from "@/context/WalletContext";
import { getChainById } from "@/lib/chains";
import { cn } from "@/lib/utils";

interface WalletConnectButtonProps {
  isMobile?: boolean;
}

export function WalletConnectButton({
  isMobile = false,
}: WalletConnectButtonProps) {
  const { address, isConnected, isConnecting, chainId, connect, disconnect } =
    useWallet();
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const chain = chainId ? getChainById(chainId) : null;

  const shortenAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const copyAddress = async () => {
    if (address) {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const openExplorer = () => {
    if (address && chain) {
      window.open(`${chain.explorerUrl}/address/${address}`, "_blank");
    }
  };

  if (!isConnected) {
    return (
      <button
        onClick={connect}
        disabled={isConnecting}
        className={cn(
          "relative inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200",
          "bg-gradient-primary text-primary-foreground shadow-glow",
          "hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]",
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100",
          isMobile ? "w-full px-4 py-3 text-sm" : "px-4 py-2.5 text-sm"
        )}
      >
        {isConnecting ? (
          <>
            <div className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
            <span>Connecting...</span>
          </>
        ) : (
          <>
            <Wallet className="h-4 w-4" />
            <span>Connect Wallet</span>
          </>
        )}
      </button>
    );
  }

  if (isMobile) {
    return (
      <div className="space-y-2">
        <div className="rounded-lg bg-muted/50 p-3">
          <p className="text-xs text-muted-foreground mb-1">Connected Wallet</p>
          <div className="flex items-center gap-2">
            {chain && (
              <span
                className="flex h-5 w-5 items-center justify-center rounded text-xs"
                style={{
                  backgroundColor: chain.color + "20",
                  color: chain.color,
                }}
              >
                {chain.icon}
              </span>
            )}
            <p className="font-mono text-sm font-medium truncate">{address}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={copyAddress}
            className="flex-1 flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm border border-border bg-card hover:bg-muted/50 transition-colors"
          >
            {copied ? (
              <Check className="h-4 w-4 text-success" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            onClick={openExplorer}
            className="flex-1 flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm border border-border bg-card hover:bg-muted/50 transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            Explorer
          </button>
          <button
            onClick={disconnect}
            className="flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "inline-flex items-center gap-2 rounded-lg px-3 py-2 transition-all duration-200",
          "glass-card hover:bg-muted/50",
          isOpen && "bg-muted/50"
        )}
      >
        {chain && (
          <span
            className="flex h-6 w-6 items-center justify-center rounded-full text-xs"
            style={{ backgroundColor: chain.color + "20", color: chain.color }}
          >
            {chain.icon}
          </span>
        )}
        <span className="font-mono text-sm font-medium">
          {shortenAddress(address!)}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-muted-foreground transition-transform",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-full z-50 mt-2 w-64 animate-slide-up rounded-lg border border-border bg-card p-3 shadow-card">
            <div className="mb-3 rounded-md bg-muted/50 p-3">
              <p className="text-xs text-muted-foreground mb-1">
                Connected Address
              </p>
              <p className="font-mono text-sm font-medium truncate">
                {address}
              </p>
              {chain && (
                <div className="mt-2 flex items-center gap-1.5">
                  <span
                    className="flex h-4 w-4 items-center justify-center rounded text-[10px]"
                    style={{
                      backgroundColor: chain.color + "20",
                      color: chain.color,
                    }}
                  >
                    {chain.icon}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {chain.name}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <button
                onClick={copyAddress}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-success" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                {copied ? "Copied!" : "Copy Address"}
              </button>

              <button
                onClick={openExplorer}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                View on Explorer
              </button>

              <div className="my-2 border-t border-border" />

              <button
                onClick={() => {
                  disconnect();
                  setIsOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-destructive hover:bg-destructive/10 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Disconnect
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
