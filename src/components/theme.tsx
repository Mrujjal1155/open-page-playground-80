
export const THEME_INIT_SCRIPT = `try{if(!/^\/admin(\/|$)/.test(location.pathname)){document.documentElement.classList.remove('dark');}}catch(e){}`;

export function useTheme() {
  return { theme: "light" as const, toggle: () => {} };
}

// Site is always light (white) mode; the toggle is intentionally hidden.
export function ThemeToggle(_props: { className?: string }) {
  return null;
}
