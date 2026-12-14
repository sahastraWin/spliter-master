"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/convex/_generated/api";
import { useConvexMutation, useConvexQuery } from "@/hooks/use-convex-query";
import { balanceTone, formatMoney } from "@/lib/money";

// Form schema validation
const settlementSchema = z.object({
  amount: z
    .string()
    .min(1, "Amount is required")
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: "Amount must be a positive number",
    }),
  note: z.string().optional(),
  paymentType: z.enum(["youPaid", "theyPaid"]),
});

const optionCard =
  "flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border border-input p-3 text-sm font-medium transition-colors hover:bg-accent has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent";

/** Positive balance: they owe you. Negative: you owe them. */
const describe = (balance) =>
  Math.abs(balance) < 0.005
    ? "Settled up"
    : balance > 0
      ? `Owes you ${formatMoney(balance)}`
      : `You owe ${formatMoney(balance)}`;

export default function SettlementForm({ entityType, entityData, onSuccess }) {
  const { data: currentUser } = useConvexQuery(api.users.getCurrentUser);
  const createSettlement = useConvexMutation(api.settlements.createSettlement);
  const [selectedMemberId, setSelectedMemberId] = useState("");

  const isGroup = entityType === "group";
  const counterpart = isGroup
    ? entityData.balances.find((m) => m.userId === selectedMemberId)
    : entityData.counterpart;
  const balance = isGroup
    ? (counterpart?.netBalance ?? 0)
    : entityData.netBalance;

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(settlementSchema),
    defaultValues: {
      amount: "",
      note: "",
      // Whoever owes is the likely payer.
      paymentType: !isGroup && entityData.netBalance > 0 ? "theyPaid" : "youPaid",
    },
  });

  const paymentType = useWatch({ control, name: "paymentType" });

  const selectMember = (userId) => {
    setSelectedMemberId(userId);
    const member = entityData.balances.find((m) => m.userId === userId);
    setValue("paymentType", member?.netBalance > 0 ? "theyPaid" : "youPaid");
  };

  const payFullBalance = () => {
    setValue("amount", Math.abs(balance).toFixed(2), { shouldValidate: true });
    setValue("paymentType", balance > 0 ? "theyPaid" : "youPaid");
  };

  const onSubmit = async (data) => {
    if (!counterpart) {
      toast.error("Please select a group member to settle with");
      return;
    }

    const youPaid = data.paymentType === "youPaid";

    try {
      await createSettlement.mutate({
        amount: parseFloat(data.amount),
        note: data.note,
        paidByUserId: youPaid ? currentUser._id : counterpart.userId,
        receivedByUserId: youPaid ? counterpart.userId : currentUser._id,
        ...(isGroup && { groupId: entityData.group.id }),
      });

      toast.success("Settlement recorded");
      onSuccess?.();
    } catch (error) {
      toast.error("Failed to record settlement: " + error.message);
    }
  };

  if (!currentUser) return null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {isGroup ? (
        <div className="space-y-2">
          <Label id="member-label">Who are you settling with?</Label>
          <RadioGroup
            aria-labelledby="member-label"
            value={selectedMemberId}
            onValueChange={selectMember}
            className="gap-2"
          >
            {entityData.balances.map((member) => (
              <label key={member.userId} className={optionCard}>
                <RadioGroupItem value={member.userId} />
                <UserAvatar user={member} className="size-8" />
                <span className="min-w-0 flex-1 truncate">{member.name}</span>
                <span className={`figure ${balanceTone(member.netBalance)}`}>
                  {describe(member.netBalance)}
                </span>
              </label>
            ))}
          </RadioGroup>
        </div>
      ) : (
        <div className="rounded-lg bg-muted p-4 text-center">
          <p className="text-sm text-muted-foreground">
            Current balance with {counterpart.name}
          </p>
          <p
            className={`figure font-display text-3xl font-extrabold ${balanceTone(balance)}`}
          >
            {describe(balance)}
          </p>
        </div>
      )}

      {counterpart && (
        <>
          <div className="space-y-2">
            <Label id="payer-label">Who paid?</Label>
            <RadioGroup
              aria-labelledby="payer-label"
              value={paymentType}
              onValueChange={(value) => setValue("paymentType", value)}
              className="gap-2 sm:grid-cols-2"
            >
              <label className={optionCard}>
                <RadioGroupItem value="youPaid" />
                <UserAvatar user={currentUser} className="size-7" />
                <span>You paid {counterpart.name}</span>
              </label>
              <label className={optionCard}>
                <RadioGroupItem value="theyPaid" />
                <UserAvatar user={counterpart} className="size-7" />
                <span>{counterpart.name} paid you</span>
              </label>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="amount">Amount</Label>
              {Math.abs(balance) >= 0.005 && (
                <button
                  type="button"
                  onClick={payFullBalance}
                  className="cursor-pointer text-sm font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Use full balance
                </button>
              )}
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                $
              </span>
              <Input
                id="amount"
                placeholder="0.00"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                className="figure pl-7"
                aria-invalid={!!errors.amount}
                {...register("amount")}
              />
            </div>
            {errors.amount && (
              <p role="alert" className="text-sm text-negative">
                {errors.amount.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Note (optional)</Label>
            <Textarea
              id="note"
              placeholder="Dinner, rent, etc."
              {...register("note")}
            />
          </div>
        </>
      )}

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={isSubmitting || !counterpart}
      >
        {isSubmitting ? "Recording..." : "Record settlement"}
      </Button>
    </form>
  );
}
