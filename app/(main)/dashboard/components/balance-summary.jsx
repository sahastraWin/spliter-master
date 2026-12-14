import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { EmptyState } from "@/components/shared/states";
import { UserAvatar } from "@/components/shared/user-avatar";
import { formatMoney } from "@/lib/money";

function Rows({ title, items, tone }) {
  if (!items.length) return null;

  return (
    <div>
      <h3 className="mb-1 text-xs font-semibold text-muted-foreground">
        {title}
      </h3>
      <ul>
        {items.map((item) => (
          <li key={item.userId}>
            <Link
              href={`/person/${item.userId}`}
              className="-mx-2 flex min-h-11 items-center justify-between gap-3 rounded-md px-2 py-1.5 transition-colors hover:bg-accent"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <UserAvatar user={item} className="size-8" />
                <span className="truncate text-sm font-medium">
                  {item.name}
                </span>
              </span>
              <span className={`figure font-semibold ${tone}`}>
                {formatMoney(item.amount)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BalanceSummary({ balances }) {
  if (!balances) return null;

  const { youAreOwedBy, youOwe } = balances.oweDetails;

  if (!youAreOwedBy.length && !youOwe.length) {
    return (
      <EmptyState
        icon={CircleCheck}
        title="You're all settled up"
        description="New shared expenses will show up here."
        className="py-4"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Rows title="Owes you" items={youAreOwedBy} tone="text-positive" />
      <Rows title="You owe" items={youOwe} tone="text-negative" />
    </div>
  );
}
