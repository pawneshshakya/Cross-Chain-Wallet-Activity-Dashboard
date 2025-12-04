import { Activity, Menu, X } from "lucide-react";
import { useState } from "react";
import { WalletConnectButton } from "./WalletConnectButton";
import { NetworkSelector } from "./NetworkSelector";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-lg">
      <div className="container flex h-14 sm:h-16 items-center justify-between px-4">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-gradient-primary">
            <Activity className="h-4 w-4 sm:h-5 sm:w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-semibold leading-none">
              ChainScope
            </h1>
            <p className="text-[10px] sm:text-xs text-muted-foreground hidden xs:block">
              Multi-Chain Dashboard
            </p>
          </div>
        </div>

        {/* Desktop controls */}
        <div className="hidden md:flex items-center gap-2">
          <NetworkSelector />
          <ThemeToggle />
          <WalletConnectButton />
        </div>

        {/* Mobile controls */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg border border-border",
              "bg-card hover:bg-muted/50 transition-colors"
            )}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-lg animate-slide-up">
          <div className="container px-4 py-4 space-y-3">
            <div className="flex flex-col gap-3">
              <NetworkSelector isMobile />
              <WalletConnectButton isMobile />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
