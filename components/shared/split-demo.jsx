"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { SplitBar } from "@/components/shared/split-bar";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";

const FRIENDS = ["You", "Raju", "Shyam", "Babu Rao", "Anuradha", "Devi"];

/** A receipt you can play with: the product in one glance, no account needed. */
export function SplitDemo() {
  const [bill, setBill] = useState("2400");
  const [count, setCount] = useState(3);

  const total = Math.max(0, parseFloat(bill) || 0);
  const friends = FRIENDS.slice(0, count);
  const share = total / count;

  return (
    <div className="rounded-2xl bg-card p-5 text-left shadow-card sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-display text-lg font-bold">Try a split</p>
        <p className="text-xs text-muted-foreground">Nothing is saved</p>
      </div>

      <label
        htmlFor="demo-bill"
        className="mt-4 block text-sm text-muted-foreground"
      >
        The bill
      </label>
      <div className="flex items-center gap-1 border-b-2 border-input font-display font-extrabold focus-within:border-primary">
        <span className="text-2xl text-muted-foreground">$</span>
        <input
          id="demo-bill"
          type="number"
          inputMode="decimal"
          min="0"
          value={bill}
          onChange={(e) => setBill(e.target.value)}
          className="figure w-full bg-transparent text-4xl outline-none"
        />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Split between {count}</p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Remove a person"
            disabled={count <= 2}
            onClick={() => setCount(count - 1)}
          >
            <Minus />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Add a person"
            disabled={count >= FRIENDS.length}
            onClick={() => setCount(count + 1)}
          >
            <Plus />
          </Button>
        </div>
      </div>

      <SplitBar
        className="mt-4 h-4"
        label={`${formatMoney(total)} split ${count} ways`}
        segments={friends.map((name) => ({ key: name, value: 1 }))}
      />

      {/* Perforation, as on a till receipt. */}
      <div className="my-4 border-t-2 border-dashed" />

      <ul className="space-y-1.5">
        {friends.map((name) => (
          <li key={name} className="flex justify-between text-sm">
            <span>{name}</span>
            <span className="figure font-semibold">{formatMoney(share)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
