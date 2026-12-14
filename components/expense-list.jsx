"use client";

import { useState } from "react";
import { format } from "date-fns";
import { ChevronDown, Receipt, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/states";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { api } from "@/convex/_generated/api";
import { useConvexMutation, useConvexQuery } from "@/hooks/use-convex-query";
import { getCategoryById } from "@/lib/expense-categories";
import { formatMoney } from "@/lib/money";

/** What this expense did to your balance. */
function yourStake(expense, userId) {
  const mine = expense.splits.find((s) => s.userId === userId);

  if (expense.paidByUserId === userId) {
    const lent = expense.splits
      .filter((s) => s.userId !== userId && !s.paid)
      .reduce((sum, s) => sum + s.amount, 0);
    return lent
      ? { label: "you lent", amount: lent, tone: "text-positive" }
      : { label: "your own", amount: 0, tone: "text-muted-foreground" };
  }

  if (mine && !mine.paid) {
    return { label: "you owe", amount: mine.amount, tone: "text-negative" };
  }
  return { label: "not involved", amount: 0, tone: "text-muted-foreground" };
}

export function ExpenseList({
  expenses,
  showOtherPerson = true,
  otherPersonId = null,
  userLookupMap = {},
}) {
  const { data: currentUser } = useConvexQuery(api.users.getCurrentUser);
  const deleteExpense = useConvexMutation(api.expenses.deleteExpense);
  const [pendingDelete, setPendingDelete] = useState(null);

  if (!expenses || !expenses.length) {
    return (
      <Card>
        <EmptyState
          icon={Receipt}
          title="No expenses yet"
          description="Add one and the split will appear here."
        />
      </Card>
    );
  }

  const userOf = (userId) =>
    userId === currentUser?._id
      ? { ...currentUser, name: "You" }
      : (userLookupMap[userId] ?? { name: "Other user" });

  const canDelete = (expense) =>
    !!currentUser &&
    (expense.createdBy === currentUser._id ||
      expense.paidByUserId === currentUser._id);

  const confirmDelete = async () => {
    try {
      await deleteExpense.mutate({ expenseId: pendingDelete._id });
      toast.success("Expense deleted");
      setPendingDelete(null);
    } catch (error) {
      toast.error("Failed to delete expense: " + error.message);
    }
  };

  const newestFirst = [...expenses].sort((a, b) => b.date - a.date);

  return (
    <>
      <Card className="gap-0 divide-y py-0">
        {newestFirst.map((expense) => {
          const { icon: Icon } = getCategoryById(expense.category);
          const stake = yourStake(expense, currentUser?._id);
          const shares = expense.splits.filter(
            (split) =>
              showOtherPerson ||
              split.userId === currentUser?._id ||
              split.userId === otherPersonId
          );

          return (
            <article key={expense._id} className="p-4">
              <div className="flex items-center gap-3">
                <time
                  dateTime={new Date(expense.date).toISOString()}
                  className="w-9 shrink-0 text-center leading-none"
                >
                  <span className="block text-xs text-muted-foreground">
                    {format(expense.date, "MMM")}
                  </span>
                  <span className="figure block font-display text-xl font-bold">
                    {format(expense.date, "d")}
                  </span>
                </time>

                <span className="hidden size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground sm:flex">
                  <Icon className="size-[18px]" />
                </span>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold">
                    {expense.description}
                  </h3>
                  <p className="figure truncate text-sm text-muted-foreground">
                    {userOf(expense.paidByUserId).name} paid{" "}
                    {formatMoney(expense.amount)}
                  </p>
                </div>

                <div className={`shrink-0 text-right ${stake.tone}`}>
                  <span className="block text-xs">{stake.label}</span>
                  {stake.amount > 0 && (
                    <span className="figure block font-semibold">
                      {formatMoney(stake.amount)}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-1 flex items-start justify-between gap-2 pl-12">
                <details className="group min-w-0 flex-1">
                  <summary className="inline-flex h-9 cursor-pointer list-none items-center gap-1 rounded-md text-xs font-semibold text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
                    Split details
                    <ChevronDown className="size-3.5 transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="mt-1 space-y-2 rounded-lg bg-muted p-3">
                    {shares.map((split) => {
                      const person = userOf(split.userId);
                      return (
                        <li
                          key={split.userId}
                          className="flex items-center gap-2 text-sm"
                        >
                          <UserAvatar user={person} className="size-6" />
                          <span className="min-w-0 flex-1 truncate">
                            {person.name}
                          </span>
                          <span className="figure font-medium">
                            {formatMoney(split.amount)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </details>

                {canDelete(expense) && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-9 text-muted-foreground hover:bg-negative-soft hover:text-negative"
                    onClick={() => setPendingDelete(expense)}
                    aria-label={`Delete ${expense.description}`}
                  >
                    <Trash2 />
                  </Button>
                )}
              </div>
            </article>
          );
        })}
      </Card>

      <Dialog
        open={!!pendingDelete}
        onOpenChange={(open) => !open && setPendingDelete(null)}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete this expense?</DialogTitle>
            <DialogDescription>
              &ldquo;{pendingDelete?.description}&rdquo; will be removed for
              everyone, and balances will update. This can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingDelete(null)}>
              Keep it
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleteExpense.isLoading}
            >
              {deleteExpense.isLoading ? "Deleting..." : "Delete expense"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
