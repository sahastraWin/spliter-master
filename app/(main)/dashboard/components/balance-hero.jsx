import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { SplitBar } from "@/components/shared/split-bar";
import { Card, CardContent } from "@/components/ui/card";
import { balanceTone, formatMoney, formatSigned } from "@/lib/money";

const people = (count) => `${count} ${count === 1 ? "person" : "people"}`;

function Side({ icon: Icon, tone, label, amount, detail }) {
  return (
    <div className="flex items-start gap-3">
      <span className={`flex size-9 items-center justify-center rounded-full ${tone}`}>
        <Icon className="size-4" />
      </span>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="figure font-display text-2xl font-bold">
          {formatMoney(amount)}
        </p>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </div>
    </div>
  );
}

export function BalanceHero({ balances }) {
  const total = balances?.totalBalance ?? 0;
  const owedCount = balances?.oweDetails?.youAreOwedBy?.length ?? 0;
  const oweCount = balances?.oweDetails?.youOwe?.length ?? 0;
  const owed = Math.max(0, balances?.youAreOwed ?? 0);
  const owe = Math.max(0, balances?.youOwe ?? 0);

  const headline =
    Math.abs(total) < 0.005
      ? "You're all square"
      : total > 0
        ? "Overall, you are owed"
        : "Overall, you owe";

  return (
    <Card>
      <CardContent className="grid gap-6 md:grid-cols-[1fr_1.2fr] md:items-center">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{headline}</p>
          <p
            className={`figure font-display text-5xl font-extrabold tracking-tight sm:text-6xl ${balanceTone(total)}`}
          >
            {formatSigned(total)}
          </p>
        </div>

        <div className="space-y-4">
          <SplitBar
            label={`Owed to you ${formatMoney(owed)}, you owe ${formatMoney(owe)}`}
            segments={[
              { key: "owed", value: owed, className: "bg-positive" },
              { key: "owe", value: owe, className: "bg-negative" },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Side
              icon={ArrowDownLeft}
              tone="bg-positive-soft text-positive"
              label="Owed to you"
              amount={owed}
              detail={owedCount ? `From ${people(owedCount)}` : "Nothing pending"}
            />
            <Side
              icon={ArrowUpRight}
              tone="bg-negative-soft text-negative"
              label="You owe"
              amount={owe}
              detail={oweCount ? `To ${people(oweCount)}` : "You don't owe anyone"}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
