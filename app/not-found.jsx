import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SplitBar } from "@/components/shared/split-bar";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="gradient-title text-7xl">404</h1>
      <SplitBar
        className="my-4 w-40"
        segments={[
          { key: "a", value: 2 },
          { key: "b", value: 1 },
        ]}
      />
      <h2 className="font-display text-2xl font-bold">Page not found</h2>
      <p className="mt-2 text-muted-foreground">
        This one isn&apos;t on the bill.
      </p>
      <Button asChild size="lg" className="mt-6">
        <Link href="/">
          <ArrowLeft />
          Return home
        </Link>
      </Button>
    </div>
  );
}
