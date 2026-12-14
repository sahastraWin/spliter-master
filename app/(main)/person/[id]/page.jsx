"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeftRight, Plus } from "lucide-react";
import { ExpenseList } from "@/components/expense-list";
import { SettlementList } from "@/components/settlement-list";
import { BackButton, PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/states";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/convex/_generated/api";
import { useConvexQuery } from "@/hooks/use-convex-query";
import { balanceTone, formatMoney } from "@/lib/money";

export default function PersonExpensesPage() {
  const params = useParams();

  const { data, isLoading } = useConvexQuery(
    api.expenses.getExpensesBetweenUsers,
    { userId: params.id }
  );

  if (isLoading) return <PageSkeleton className="mx-auto max-w-4xl" />;

  const otherUser = data?.otherUser;
  const expenses = data?.expenses || [];
  const settlements = data?.settlements || [];
  const balance = data?.balance || 0;
  const settled = Math.abs(balance) < 0.005;
  const userLookupMap = { [otherUser?.id]: otherUser };

  return (
    <div className="mx-auto max-w-4xl">
      <BackButton />
      <PageHeader
        title={otherUser?.name}
        description={otherUser?.email}
        media={<UserAvatar user={otherUser} className="size-14" />}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href={`/settlements/user/${params.id}`}>
                <ArrowLeftRight />
                Settle up
              </Link>
            </Button>
            <Button asChild>
              <Link href={`/expenses/new?person=${params.id}`}>
                <Plus />
                Add expense
              </Link>
            </Button>
          </>
        }
      />

      <Card className="mb-6">
        <CardContent className="flex flex-wrap items-end justify-between gap-2">
          <p className="font-medium">
            {settled
              ? "You are all settled up"
              : balance > 0
                ? `${otherUser?.name} owes you`
                : `You owe ${otherUser?.name}`}
          </p>
          <p
            className={`figure font-display text-4xl font-extrabold ${balanceTone(balance)}`}
          >
            {formatMoney(balance)}
          </p>
        </CardContent>
      </Card>

      <Tabs defaultValue="expenses" className="gap-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="expenses">
            Expenses ({expenses.length})
          </TabsTrigger>
          <TabsTrigger value="settlements">
            Settlements ({settlements.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="expenses">
          <ExpenseList
            expenses={expenses}
            showOtherPerson={false}
            otherPersonId={params.id}
            userLookupMap={userLookupMap}
          />
        </TabsContent>

        <TabsContent value="settlements">
          <SettlementList
            settlements={settlements}
            userLookupMap={userLookupMap}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
