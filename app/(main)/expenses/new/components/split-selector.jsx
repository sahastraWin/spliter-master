"use client";

import { useEffect, useMemo, useState } from "react";
import { SplitBar } from "@/components/shared/split-bar";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { formatMoney } from "@/lib/money";

/** Number box that leaves your typing alone until you move on. */
function NumberField({ value, decimals, onCommit, ...props }) {
  const [draft, setDraft] = useState(null);

  return (
    <Input
      type="number"
      inputMode="decimal"
      min="0"
      value={draft ?? value.toFixed(decimals)}
      onChange={(e) => {
        setDraft(e.target.value);
        onCommit(parseFloat(e.target.value) || 0);
      }}
      onFocus={(e) => e.target.select()}
      onBlur={() => setDraft(null)}
      {...props}
    />
  );
}

export function SplitSelector({
  type,
  amount,
  participants,
  currentUserId,
  onSplitsChange,
}) {
  // Values the user typed; everyone else keeps an even share.
  // Exact amounts are tied to the total they were entered against.
  const [edits, setEdits] = useState({ amount, values: {} });
  const values = useMemo(
    () => (type === "exact" && edits.amount !== amount ? {} : edits.values),
    [type, edits, amount]
  );

  const splits = useMemo(() => {
    if (!amount || amount <= 0 || participants.length === 0) return [];
    const count = participants.length;

    return participants.map((participant) => {
      let share = amount / count;
      let percentage = 100 / count;
      const edited = values[participant.id];

      if (type === "percentage" && edited !== undefined) {
        percentage = edited;
        share = (amount * edited) / 100;
      } else if (type === "exact" && edited !== undefined) {
        share = edited;
        percentage = (edited / amount) * 100;
      }

      return {
        userId: participant.id,
        name: participant.name,
        imageUrl: participant.imageUrl,
        amount: share,
        percentage,
      };
    });
  }, [type, amount, participants, values]);

  useEffect(() => {
    onSplitsChange(splits);
  }, [splits, onSplitsChange]);

  const edit = (userId, value) =>
    setEdits({ amount, values: { ...values, [userId]: value } });

  if (!splits.length) {
    return (
      <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
        Enter an amount to preview each share.
      </p>
    );
  }

  const totalAmount = splits.reduce((sum, s) => sum + s.amount, 0);
  const totalPercentage = splits.reduce((sum, s) => sum + s.percentage, 0);
  const difference = amount - totalAmount;
  const balanced = Math.abs(difference) <= 0.01;

  return (
    <div className="space-y-3">
      <SplitBar
        label="How the bill is divided"
        segments={splits.map((s) => ({ key: s.userId, value: s.amount }))}
      />

      <ul className="divide-y">
        {splits.map((split) => {
          const name = split.userId === currentUserId ? "You" : split.name;
          return (
            <li
              key={split.userId}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5"
            >
              <span className="flex min-w-28 flex-1 items-center gap-2 sm:flex-none">
                <UserAvatar user={split} className="size-7" />
                <span className="truncate text-sm font-medium">{name}</span>
              </span>

              {type === "percentage" && (
                <>
                  <Slider
                    aria-label={`${name} percentage`}
                    value={[split.percentage]}
                    min={0}
                    max={100}
                    step={1}
                    onValueChange={([value]) => edit(split.userId, value)}
                    className="order-last w-full sm:order-none sm:w-auto sm:flex-1"
                  />
                  <span className="flex items-center gap-1">
                    <NumberField
                      aria-label={`${name} percentage`}
                      value={split.percentage}
                      decimals={1}
                      max="100"
                      onCommit={(value) => edit(split.userId, value)}
                      className="figure h-9 w-20 text-right"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </span>
                </>
              )}

              {type === "exact" && (
                <span className="ml-auto flex items-center gap-1">
                  <span className="text-sm text-muted-foreground">$</span>
                  <NumberField
                    aria-label={`${name} amount`}
                    value={split.amount}
                    decimals={2}
                    step="0.01"
                    onCommit={(value) => edit(split.userId, value)}
                    className="figure h-9 w-28 text-right"
                  />
                </span>
              )}

              {type !== "exact" && (
                <span className="figure ml-auto w-24 text-right text-sm font-semibold">
                  {formatMoney(split.amount)}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      <p
        role="status"
        className={`figure flex justify-between rounded-md px-3 py-2 text-sm font-semibold ${
          balanced ? "bg-positive-soft text-positive" : "bg-warning-soft text-warning"
        }`}
      >
        <span>
          {balanced
            ? "Adds up"
            : difference > 0
              ? `${formatMoney(difference)} left to assign`
              : `${formatMoney(difference)} over the total`}
        </span>
        <span>
          {formatMoney(totalAmount)} · {totalPercentage.toFixed(0)}%
        </span>
      </p>
    </div>
  );
}
