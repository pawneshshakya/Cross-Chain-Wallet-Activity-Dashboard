import { Filter } from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { SUPPORTED_CHAINS } from "@/lib/chains";
import { cn } from "@/lib/utils";

interface ChainFilterProps {
  showAllChains: boolean;
  onToggleAllChains: (value: boolean) => void;
}

export function ChainFilter({
  showAllChains,
  onToggleAllChains,
}: ChainFilterProps) {
  const { selectedChainId, setSelectedChainId } = useWallet();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Filter className="h-4 w-4" />
        <span>Filter:</span>
      </div>

      <button
        onClick={() => onToggleAllChains(true)}
        className={cn(
          "rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-200",
          showAllChains
            ? "bg-primary text-primary-foreground shadow-sm"
            : "bg-muted hover:bg-muted/80 text-muted-foreground"
        )}
      >
        All Chains
      </button>

      {SUPPORTED_CHAINS.map((chain) => (
        <button
          key={chain.chainId}
          onClick={() => {
            setSelectedChainId(chain.chainId);
            onToggleAllChains(false);
          }}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-200",
            !showAllChains && selectedChainId === chain.chainId
              ? "shadow-sm"
              : "bg-muted hover:bg-muted/80 text-muted-foreground"
          )}
          style={
            !showAllChains && selectedChainId === chain.chainId
              ? { backgroundColor: chain.color + "20", color: chain.color }
              : undefined
          }
        >
          <span className="text-xs">{chain.icon}</span>
          <span>{chain.shortName}</span>
        </button>
      ))}
    </div>
  );
}
