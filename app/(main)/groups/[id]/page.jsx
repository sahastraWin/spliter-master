"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeftRight, Plus, Users } from "lucide-react";
import { ExpenseList } from "@/components/expense-list";
import { GroupBalances } from "@/components/group-balances";
import { GroupMembers } from "@/components/group-members";
import { SettlementList } from "@/components/settlement-list";
import { BackButton, PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/convex/_generated/api";
import { useConvexQuery } from "@/hooks/use-convex-query";

export default function GroupExpensesPage() {
  const params = useParams();

  const { data, isLoading } = useConvexQuery(api.groups.getGroupExpenses, {
    groupId: params.id,
  });

  if (isLoading) return <PageSkeleton className="mx-auto max-w-4xl" />;

  const group = data?.group;
  const members = data?.members || [];
  const expenses = data?.expenses || [];
  const settlements = data?.settlements || [];
  const balances = data?.balances || [];
  const userLookupMap = data?.userLookupMap || {};

  return (
    <div className="mx-auto max-w-4xl">
      <BackButton />
      <PageHeader
        title={group?.name}
        description={[group?.description, `${members.length} members`]
          .filter(Boolean)
          .join(" · ")}
        media={
          <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Users className="size-6" />
          </span>
        }
        actions={
          <>
            <Button asChild variant="outline">
              <Link href={`/settlements/group/${params.id}`}>
                <ArrowLeftRight />
                Settle up
              </Link>
            </Button>
            <Button asChild>
              <Link href={`/expenses/new?group=${params.id}`}>
                <Plus />
                Add expense
              </Link>
            </Button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-1 items-start gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardContent>
            <GroupBalances balances={balances} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Members</CardTitle>
          </CardHeader>
          <CardContent>
            <GroupMembers members={members} />
          </CardContent>
        </Card>
      </div>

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
          <ExpenseList expenses={expenses} userLookupMap={userLookupMap} />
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
