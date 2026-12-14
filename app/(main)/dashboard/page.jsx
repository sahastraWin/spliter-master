"use client";

import { api } from "@/convex/_generated/api";
import { useConvexQuery } from "@/hooks/use-convex-query";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BalanceHero } from "./components/balance-hero";
import { BalanceSummary } from "./components/balance-summary";
import { ExpenseSummary } from "./components/expense-summary";
import { GroupList } from "./components/group-list";

function SectionHeader({ title, href, action }) {
  return (
    <CardHeader>
      <div className="flex items-center justify-between gap-3">
        <CardTitle>{title}</CardTitle>
        <Link
          href={href}
          className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          {action}
        </Link>
      </div>
    </CardHeader>
  );
}

export default function Dashboard() {
  const { data: balances, isLoading: balancesLoading } = useConvexQuery(
    api.dashboard.getUserBalances
  );

  const { data: groups, isLoading: groupsLoading } = useConvexQuery(
    api.dashboard.getUserGroups
  );

  const { data: totalSpent, isLoading: totalSpentLoading } = useConvexQuery(
    api.dashboard.getTotalSpent
  );

  const { data: monthlySpending, isLoading: monthlySpendingLoading } =
    useConvexQuery(api.dashboard.getMonthlySpending);

  const isLoading =
    balancesLoading ||
    groupsLoading ||
    totalSpentLoading ||
    monthlySpendingLoading;

  if (isLoading) return <PageSkeleton />;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Where you stand with everyone, right now."
      />

      <BalanceHero balances={balances} />

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <SectionHeader
              title="Who owes what"
              href="/contacts"
              action="All people"
            />
            <CardContent>
              <BalanceSummary balances={balances} />
            </CardContent>
          </Card>

          <Card>
            <SectionHeader
              title="Your groups"
              href="/contacts"
              action="View all"
            />
            <CardContent className="space-y-3">
              <GroupList groups={groups} />
              <Button variant="outline" asChild className="w-full">
                <Link href="/contacts?createGroup=true">
                  <UserPlus />
                  Create new group
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <ExpenseSummary
            monthlySpending={monthlySpending}
            totalSpent={totalSpent}
          />
        </div>
      </div>
    </div>
  );
}
