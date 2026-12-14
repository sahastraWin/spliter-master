import Link from "next/link";
import { Users } from "lucide-react";
import { EmptyState } from "@/components/shared/states";
import { balanceTone, formatMoney } from "@/lib/money";

export function GroupList({ groups }) {
  if (!groups || groups.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No groups yet"
        description="Create a group to start tracking shared expenses."
        className="py-4"
      />
    );
  }

  return (
    <ul>
      {groups.map((group) => {
        const balance = group.balance || 0;
        const settled = Math.abs(balance) < 0.005;

        return (
          <li key={group.id}>
            <Link
              href={`/groups/${group.id}`}
              className="-mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-2 transition-colors hover:bg-accent"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Users className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">
                    {group.name}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {group.members.length} members
                  </span>
                </span>
              </span>

              <span className={`text-right ${balanceTone(balance)}`}>
                <span className="block text-xs">
                  {settled ? "Settled" : balance > 0 ? "You get" : "You owe"}
                </span>
                {!settled && (
                  <span className="figure block text-sm font-semibold">
                    {formatMoney(balance)}
                  </span>
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
