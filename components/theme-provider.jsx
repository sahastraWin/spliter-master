"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

export const THEMES = ["light", "dark", "butter", "lagoon"];

export function ThemeProvider({ children }) {
  return (
    <NextThemesProvider
      attribute="class"
      themes={THEMES}
      defaultTheme="system"
      enableSystem
      enableColorScheme={false}
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
