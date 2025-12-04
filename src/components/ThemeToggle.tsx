import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={cn(
        "relative inline-flex h-9 w-9 items-center justify-center rounded-lg transition-all duration-200",
        "border border-border bg-card hover:bg-muted"
      )}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
    >
      <Sun
        className={cn(
          "h-4 w-4 transition-all duration-300",
          theme === "dark" ? "rotate-0 scale-100" : "rotate-90 scale-0 absolute"
        )}
      />
      <Moon
        className={cn(
          "h-4 w-4 transition-all duration-300",
          theme === "light"
            ? "rotate-0 scale-100"
            : "-rotate-90 scale-0 absolute"
        )}
      />
    </button>
  );
}
