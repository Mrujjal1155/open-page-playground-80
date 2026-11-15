import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useRouterState } from "@tanstack/react-router";

export const THEME_INIT_SCRIPT = `try{if(!document.documentElement.classList.contains('landing-light')){var t=localStorage.getItem('qorix-theme')||'dark';document.documentElement.classList.toggle('dark',t!=='light');}}catch(e){}`;

export function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    if (pathname === "/") return;
    const stored = (localStorage.getItem("qorix-theme") as "light" | "dark" | null) ?? "dark";
    setTheme(stored);
    document.documentElement.classList.toggle("dark", stored !== "light");
  }, [pathname]);

  function toggle() {
    if (pathname === "/") return;
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("qorix-theme", next);
    document.documentElement.classList.toggle("dark", next !== "light");
  }

  return { theme, toggle };
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const isLanding = useRouterState({ select: (state) => state.location.pathname === "/" });
  if (isLanding) return null;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle colour theme"
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground ${className}`}
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
