"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { BackButton, PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/states";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/convex/_generated/api";
import { useConvexQuery } from "@/hooks/use-convex-query";
import { ExpenseForm } from "./components/expense-form";

function NewExpense({ groupId, personId, initialPerson }) {
  const router = useRouter();

  return (
    <Card>
      <CardContent>
        <Tabs
          className="gap-6"
          defaultValue={groupId ? "group" : "individual"}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="individual">One person</TabsTrigger>
            <TabsTrigger value="group">A group</TabsTrigger>
          </TabsList>
          <TabsContent value="individual">
            <ExpenseForm
              type="individual"
              initialPerson={initialPerson}
              onSuccess={(id) => router.push(`/person/${id ?? personId}`)}
            />
          </TabsContent>
          <TabsContent value="group">
            <ExpenseForm
              type="group"
              initialGroupId={groupId}
              onSuccess={(id) => router.push(`/groups/${id}`)}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

// Arriving from someone's page: fetch them so they are already selected.
function WithPerson({ personId }) {
  const { data, isLoading } = useConvexQuery(
    api.expenses.getExpensesBetweenUsers,
    { userId: personId }
  );

  if (isLoading) return <PageSkeleton />;

  return <NewExpense personId={personId} initialPerson={data?.otherUser} />;
}

function FromParams() {
  const params = useSearchParams();
  const personId = params.get("person");

  return personId ? (
    <WithPerson personId={personId} />
  ) : (
    <NewExpense groupId={params.get("group") ?? undefined} />
  );
}

export default function NewExpensePage() {
  return (
    <div className="mx-auto max-w-2xl">
      <BackButton />
      <PageHeader
        title="Add an expense"
        description="Record who paid and how to split it."
      />
      <Suspense fallback={<PageSkeleton />}>
        <FromParams />
      </Suspense>
    </div>
  );
}
