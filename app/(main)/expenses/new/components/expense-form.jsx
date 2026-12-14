"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { toast } from "sonner";
import { PageSkeleton } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/convex/_generated/api";
import { useConvexMutation, useConvexQuery } from "@/hooks/use-convex-query";
import { getAllCategories } from "@/lib/expense-categories";
import { CategorySelector } from "./category-selector";
import { GroupSelector } from "./group-selector";
import { ParticipantSelector } from "./participant-selector";
import { SplitSelector } from "./split-selector";

// Form schema validation
const expenseSchema = z.object({
  description: z.string().min(1, "Description is required"),
  amount: z
    .string()
    .min(1, "Amount is required")
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: "Amount must be a positive number",
    }),
  category: z.string().optional(),
  date: z.date(),
  paidByUserId: z.string().min(1, "Payer is required"),
  splitType: z.enum(["equal", "percentage", "exact"]),
  groupId: z.string().optional(),
});

function FieldError({ error }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-sm text-negative">
      {error.message}
    </p>
  );
}

export function ExpenseForm({
  type = "individual",
  initialGroupId,
  initialPerson,
  onSuccess,
}) {
  const [addedParticipants, setAddedParticipants] = useState(
    initialPerson ? [initialPerson] : []
  );
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [splits, setSplits] = useState([]);

  // Mutations and queries
  const { data: currentUser } = useConvexQuery(api.users.getCurrentUser);
  const createExpense = useConvexMutation(api.expenses.createExpense);
  const categories = getAllCategories();

  // Set up form with validation
  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      description: "",
      amount: "",
      category: "foodDrink",
      date: new Date(),
      paidByUserId: "",
      splitType: "equal",
      groupId: undefined,
    },
  });

  const [amountValue, category, date, paidByUserId, splitType] = useWatch({
    control,
    name: ["amount", "category", "date", "paidByUserId", "splitType"],
  });

  // A group brings its own member list; one-to-one is you plus whoever you add.
  const participants = useMemo(() => {
    if (!currentUser) return [];
    if (type === "group" && selectedGroup) return selectedGroup.members;

    const me = {
      id: currentUser._id,
      name: currentUser.name,
      email: currentUser.email,
      imageUrl: currentUser.imageUrl,
    };
    return type === "group" ? [me] : [me, ...addedParticipants];
  }, [type, currentUser, selectedGroup, addedParticipants]);
  const participantKey = participants.map((p) => p.id).join();

  // You are the usual payer. Fall back to you if the payer leaves the list.
  useEffect(() => {
    if (currentUser && !participants.some((p) => p.id === paidByUserId)) {
      setValue("paidByUserId", currentUser._id);
    }
  }, [currentUser, participants, paidByUserId, setValue]);

  const handleGroupChange = useCallback(
    (group) => {
      setSelectedGroup(group);
      setValue("groupId", group.id);
    },
    [setValue]
  );

  // Handle form submission
  const onSubmit = async (data) => {
    try {
      const amount = parseFloat(data.amount);

      // Prepare splits in the format expected by the API
      const formattedSplits = splits.map((split) => ({
        userId: split.userId,
        amount: split.amount,
        paid: split.userId === data.paidByUserId,
      }));

      // Validate that splits add up to the total (with small tolerance)
      const totalSplitAmount = formattedSplits.reduce(
        (sum, split) => sum + split.amount,
        0
      );

      if (Math.abs(totalSplitAmount - amount) > 0.01) {
        toast.error(
          "Split amounts don't add up to the total. Please adjust your splits."
        );
        return;
      }

      // For 1:1 expenses, set groupId to undefined instead of empty string
      const groupId = type === "individual" ? undefined : data.groupId;

      // Create the expense
      await createExpense.mutate({
        description: data.description,
        amount,
        category: data.category || "other",
        date: data.date.getTime(), // Convert to timestamp
        paidByUserId: data.paidByUserId,
        splitType: data.splitType,
        splits: formattedSplits,
        groupId,
      });

      toast.success("Expense added");
      reset();

      const other = participants.find((p) => p.id !== currentUser._id);
      onSuccess?.(type === "individual" ? other?.id : groupId);
    } catch (error) {
      toast.error("Failed to create expense: " + error.message);
    }
  };

  if (!currentUser) return <PageSkeleton />;

  const needsPeople =
    type === "group" ? !selectedGroup : participants.length <= 1;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {/* The amount is the point of this screen, so it leads. */}
      <div className="space-y-2 rounded-lg bg-muted p-4 text-center">
        <Label htmlFor="amount" className="justify-center text-muted-foreground">
          Amount
        </Label>
        <div className="flex items-center justify-center gap-1 font-display font-extrabold">
          <span className="text-3xl text-muted-foreground">$</span>
          <input
            id="amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            autoFocus
            aria-invalid={!!errors.amount}
            className="figure w-48 rounded-md border-b-2 border-input bg-transparent text-center text-5xl outline-none placeholder:text-muted-foreground/50 focus:border-primary"
            {...register("amount")}
          />
        </div>
        <FieldError error={errors.amount} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input
          id="description"
          placeholder="Lunch, movie tickets, etc."
          aria-invalid={!!errors.description}
          {...register("description")}
        />
        <FieldError error={errors.description} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <CategorySelector
            categories={categories}
            value={category}
            onChange={(value) => setValue("category", value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="date"
                type="button"
                variant="outline"
                className="h-11 w-full justify-start bg-field font-normal"
              >
                <CalendarIcon />
                {date ? format(date, "PPP") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                required
                selected={date}
                onSelect={(value) => setValue("date", value)}
                autoFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {type === "group" ? (
        <div className="space-y-2">
          <Label htmlFor="group">Group</Label>
          <GroupSelector
            initialGroupId={initialGroupId}
            onChange={handleGroupChange}
          />
        </div>
      ) : (
        <div className="space-y-2">
          <Label>Split with</Label>
          <ParticipantSelector
            participants={participants}
            currentUserId={currentUser._id}
            onParticipantsChange={(next) =>
              setAddedParticipants(
                next.filter((p) => p.id !== currentUser._id)
              )
            }
          />
          {needsPeople && (
            <p className="text-sm text-muted-foreground">
              Add the other person to continue.
            </p>
          )}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="paidBy">Paid by</Label>
        <Select
          value={paidByUserId}
          onValueChange={(value) => value && setValue("paidByUserId", value)}
        >
          <SelectTrigger id="paidBy" className="w-full">
            <SelectValue placeholder="Select who paid" />
          </SelectTrigger>
          <SelectContent>
            {participants.map((participant) => (
              <SelectItem key={participant.id} value={participant.id}>
                {participant.id === currentUser._id ? "You" : participant.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldError error={errors.paidByUserId} />
      </div>

      <div className="space-y-3">
        <Label>Split</Label>
        <Tabs
          value={splitType}
          onValueChange={(value) => setValue("splitType", value)}
        >
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="equal">Equally</TabsTrigger>
            <TabsTrigger value="percentage">By %</TabsTrigger>
            <TabsTrigger value="exact">By amount</TabsTrigger>
          </TabsList>
        </Tabs>
        <SplitSelector
          // A fresh start whenever the method or the people change.
          key={`${splitType}:${participantKey}`}
          type={splitType}
          amount={parseFloat(amountValue) || 0}
          participants={participants}
          currentUserId={currentUser._id}
          onSplitsChange={setSplits}
        />
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={isSubmitting || needsPeople}
      >
        {isSubmitting ? "Adding..." : "Add expense"}
      </Button>
    </form>
  );
}
