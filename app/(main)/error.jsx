"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { EmptyState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";

export default function MainError({ reset }) {
  return (
    <EmptyState
      className="py-20"
      icon={TriangleAlert}
      title="This page didn't load"
      description="The record may have been removed, or you may not have access to it."
      action={
        <div className="flex gap-2">
          <Button onClick={reset}>Try again</Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">Go to dashboard</Link>
          </Button>
        </div>
      }
    />
  );
}
