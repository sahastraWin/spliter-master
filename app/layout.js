import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { ConvexClientProvider } from "@/components/convex-client-provider";
import Header from "@/components/header";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display-face",
});

export const metadata = {
  title: { default: "Splitr", template: "%s · Splitr" },
  description: "The smartest way to split expenses with friends",
  icons: { icon: "/logos/logo-s.png" },
};

// Clerk widgets read the same CSS variables, so they follow the active theme.
const clerkAppearance = {
  variables: {
    colorPrimary: "var(--primary)",
    colorPrimaryForeground: "var(--primary-foreground)",
    colorBackground: "var(--card)",
    colorForeground: "var(--foreground)",
    colorMutedForeground: "var(--muted-foreground)",
    colorInput: "var(--field)",
    colorInputForeground: "var(--foreground)",
    colorNeutral: "var(--foreground)",
    fontFamily: "var(--font-inter)",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${display.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans">
        <ThemeProvider>
          <ClerkProvider
            publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
            appearance={clerkAppearance}
          >
            <ConvexClientProvider>
              <Header />
              <main className="min-h-screen">{children}</main>
              <Toaster position="top-center" />
            </ConvexClientProvider>
          </ClerkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
