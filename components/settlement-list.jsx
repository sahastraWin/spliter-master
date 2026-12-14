"use client";

import { format } from "date-fns";
import { ArrowLeftRight } from "lucide-react";
import { EmptyState } from "@/components/shared/states";
import { Card } from "@/components/ui/card";
import { api } from "@/convex/_generated/api";
import { useConvexQuery } from "@/hooks/use-convex-query";
import { formatMoney } from "@/lib/money";

export function SettlementList({ settlements, userLookupMap }) {
  const { data: currentUser } = useConvexQuery(api.users.getCurrentUser);

  if (!settlements || !settlements.length) {
    return (
      <Card>
        <EmptyState
          icon={ArrowLeftRight}
          title="No settlements yet"
          description="Payments you record will be listed here."
        />
      </Card>
    );
  }

  const nameOf = (userId) =>
    userId === currentUser?._id
      ? "You"
      : userLookupMap[userId]?.name || "Other user";

  const newestFirst = [...settlements].sort((a, b) => b.date - a.date);

  return (
    <Card className="gap-0 divide-y py-0">
      {newestFirst.map((settlement) => {
        const paid = settlement.paidByUserId === currentUser?._id;
        const received = settlement.receivedByUserId === currentUser?._id;

        return (
          <article key={settlement._id} className="flex items-center gap-3 p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <ArrowLeftRight className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold">
                {paid
                  ? `You paid ${nameOf(settlement.receivedByUserId)}`
                  : received
                    ? `${nameOf(settlement.paidByUserId)} paid you`
                    : `${nameOf(settlement.paidByUserId)} paid ${nameOf(settlement.receivedByUserId)}`}
              </h3>
              <p className="truncate text-sm text-muted-foreground">
                {format(settlement.date, "MMM d, yyyy")}
                {settlement.note && ` · ${settlement.note}`}
              </p>
            </div>
            <span className="figure font-semibold">
              {formatMoney(settlement.amount)}
            </span>
          </article>
        );
      })}
    </Card>
  );
}
