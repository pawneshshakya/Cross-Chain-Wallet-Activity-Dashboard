import { ChevronDown, Check } from "lucide-react";
import { useState } from "react";
import { useWallet } from "@/context/WalletContext";
import { SUPPORTED_CHAINS, getChainById } from "@/lib/chains";
import { cn } from "@/lib/utils";

interface NetworkSelectorProps {
  isMobile?: boolean;
}

export function NetworkSelector({ isMobile = false }: NetworkSelectorProps) {
  const { chainId, switchChain, isConnected } = useWallet();
  const [isOpen, setIsOpen] = useState(false);

  const currentChain = chainId ? getChainById(chainId) : null;

  if (!isConnected) {
    return null;
  }

  if (isMobile) {
    return (
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground px-1">
          Switch Network
        </p>
        <div className="grid grid-cols-3 gap-2">
          {SUPPORTED_CHAINS.map((chain) => (
            <button
              key={chain.chainId}
              onClick={() => switchChain(chain.chainId)}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-lg px-2 py-3 text-xs transition-colors",
                chain.chainId === chainId
                  ? "bg-primary/10 text-primary border border-primary/30"
                  : "border border-border bg-card hover:bg-muted/50"
              )}
            >
              <span
                className="flex h-8 w-8 items-center justify-center rounded-lg text-lg"
                style={{
                  backgroundColor: chain.color + "20",
                  color: chain.color,
                }}
              >
                {chain.icon}
              </span>
              <span className="font-medium">{chain.shortName}</span>
            </button>
          ))}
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
          "border border-border bg-card hover:bg-muted/50",
          isOpen && "bg-muted/50"
        )}
      >
        {currentChain ? (
          <>
            <span
              className="flex h-5 w-5 items-center justify-center rounded text-xs"
              style={{
                backgroundColor: currentChain.color + "20",
                color: currentChain.color,
              }}
            >
              {currentChain.icon}
            </span>
            <span className="text-sm font-medium">
              {currentChain.shortName}
            </span>
          </>
        ) : (
          <span className="text-sm text-muted-foreground">Select Network</span>
        )}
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
          <div className="absolute left-0 top-full z-50 mt-2 w-48 animate-slide-up rounded-lg border border-border bg-card p-1.5 shadow-card">
            <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
              Switch Network
            </p>
            {SUPPORTED_CHAINS.map((chain) => (
              <button
                key={chain.chainId}
                onClick={() => {
                  switchChain(chain.chainId);
                  setIsOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors",
                  chain.chainId === chainId
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-muted"
                )}
              >
                <span
                  className="flex h-6 w-6 items-center justify-center rounded text-sm"
                  style={{
                    backgroundColor: chain.color + "20",
                    color: chain.color,
                  }}
                >
                  {chain.icon}
                </span>
                <span className="flex-1 text-left font-medium">
                  {chain.name}
                </span>
                {chain.chainId === chainId && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
