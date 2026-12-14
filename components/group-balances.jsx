"use client";

import { CircleCheck } from "lucide-react";
import { EmptyState } from "@/components/shared/states";
import { UserAvatar } from "@/components/shared/user-avatar";
import { api } from "@/convex/_generated/api";
import { useConvexQuery } from "@/hooks/use-convex-query";
import { balanceTone, formatMoney, formatSigned } from "@/lib/money";

/**
 * Expected `balances` shape (one object per member):
 * {
 *   id:           string;           // user id
 *   name:         string;
 *   imageUrl?:    string;
 *   totalBalance: number;           // + ve ⇒ they are owed, – ve ⇒ they owe
 *   owes:   { to: string;   amount: number }[];  // this member → others
 *   owedBy: { from: string; amount: number }[];  // others → this member
 * }
 */
export function GroupBalances({ balances }) {
  const { data: currentUser } = useConvexQuery(api.users.getCurrentUser);
  const me = balances?.find((b) => b.id === currentUser?._id);

  if (!me) {
    return (
      <p className="py-4 text-center text-muted-foreground">
        No balance information available
      </p>
    );
  }

  const userMap = Object.fromEntries(balances.map((b) => [b.id, b]));
  const rows = [
    ...me.owedBy.map(({ from, amount }) => ({ ...userMap[from], amount })),
    ...me.owes.map(({ to, amount }) => ({ ...userMap[to], amount: -amount })),
  ].sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-muted-foreground">Your balance</p>
        <p
          className={`figure font-display text-4xl font-extrabold ${balanceTone(me.totalBalance)}`}
        >
          {formatSigned(me.totalBalance)}
        </p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={CircleCheck}
          title="Everyone is settled up"
          className="border-t pb-0"
        />
      ) : (
        <ul className="divide-y border-t">
          {rows.map((member) => (
            <li key={member.id} className="flex items-center gap-3 py-2.5">
              <UserAvatar user={member} className="size-8" />
              <span className="min-w-0 flex-1 truncate text-sm font-medium">
                {member.amount > 0
                  ? `${member.name} owes you`
                  : `You owe ${member.name}`}
              </span>
              <span className={`figure font-semibold ${balanceTone(member.amount)}`}>
                {formatMoney(member.amount)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
