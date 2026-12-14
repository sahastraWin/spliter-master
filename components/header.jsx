"use client";

import { SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { Authenticated, Unauthenticated } from "convex/react";
import { LayoutDashboard, Plus, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarLoader } from "react-spinners";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Button } from "@/components/ui/button";
import { useStoreUser } from "@/hooks/use-store-user";
import { cn } from "@/lib/utils";

const DASHBOARD = { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard };
const ADD = { href: "/expenses/new", label: "Add", icon: Plus };
const CONTACTS = { href: "/contacts", label: "Contacts", icon: Users };

const isActive = (path, href) =>
  path === href ||
  (href === "/contacts" &&
    (path.startsWith("/groups") || path.startsWith("/person")));

export default function Header() {
  const { isLoading } = useStoreUser();
  const path = usePathname();

  return (
    <>
      <header className="fixed top-0 z-40 w-full border-b bg-background/85 backdrop-blur-md">
        <nav className="page-shell flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-8">
            <Link href="/" className="rounded-md">
              <Image
                src="/logos/logo.png"
                alt="Splitr home"
                width={200}
                height={90}
                priority
                className="h-9 w-auto object-contain"
              />
            </Link>

            <Authenticated>
              <div
                className={cn(
                  "hidden items-center gap-1",
                  path !== "/" && "md:flex"
                )}
              >
                {[DASHBOARD, CONTACTS].map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    aria-current={isActive(path, href) ? "page" : undefined}
                    className={cn(
                      "rounded-md px-3 py-2 text-sm font-semibold transition-colors",
                      isActive(path, href)
                        ? "bg-accent text-accent-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {label}
                  </Link>
                ))}
              </div>
            </Authenticated>
          </div>

          {path === "/" && (
            <div className="hidden items-center gap-6 lg:flex">
              {[
                ["#features", "Features"],
                ["#how-it-works", "How it works"],
              ].map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  {label}
                </Link>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            <ThemeSwitcher />

            <Authenticated>
              {path === "/" ? (
                <Button asChild size="sm">
                  <Link href="/dashboard">Dashboard</Link>
                </Button>
              ) : path === ADD.href ? null : (
                <Button asChild size="sm" className="hidden md:inline-flex">
                  <Link href="/expenses/new">
                    <Plus />
                    Add expense
                  </Link>
                </Button>
              )}
              <UserButton
                appearance={{ elements: { avatarBox: "w-9 h-9" } }}
                afterSignOutUrl="/"
              />
            </Authenticated>

            <Unauthenticated>
              <SignInButton>
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </SignInButton>
              <SignUpButton>
                <Button size="sm">Get started</Button>
              </SignUpButton>
            </Unauthenticated>
          </div>
        </nav>
        {isLoading && (
          <BarLoader
            width="100%"
            height={2}
            color="var(--primary)"
            className="!absolute bottom-0"
          />
        )}
      </header>

      {/* Phones get the three everyday destinations within thumb reach. */}
      {path !== "/" && (
        <Authenticated>
          <nav
            aria-label="Primary"
            className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
          >
            {[DASHBOARD, ADD, CONTACTS].map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(path, href) ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold",
                  isActive(path, href) ? "text-primary" : "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-12 items-center justify-center rounded-full",
                    href === ADD.href && "bg-primary text-primary-foreground"
                  )}
                >
                  <Icon className="size-5" />
                </span>
                {label}
              </Link>
            ))}
          </nav>
        </Authenticated>
      )}
    </>
  );
}
