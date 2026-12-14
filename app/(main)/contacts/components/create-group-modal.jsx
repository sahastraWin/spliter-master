"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { PersonChip } from "@/components/shared/person-chip";
import { UserSearch } from "@/components/shared/user-search";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/convex/_generated/api";
import { useConvexMutation, useConvexQuery } from "@/hooks/use-convex-query";

const groupSchema = z.object({
  name: z.string().min(1, "Group name is required"),
  description: z.string().optional(),
});

export function CreateGroupModal({ isOpen, onClose, onSuccess }) {
  const [selectedMembers, setSelectedMembers] = useState([]);

  const { data: currentUser } = useConvexQuery(api.users.getCurrentUser);
  const createGroup = useConvexMutation(api.contacts.createGroup);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(groupSchema),
    defaultValues: { name: "", description: "" },
  });

  const handleClose = () => {
    reset();
    setSelectedMembers([]);
    onClose();
  };

  const onSubmit = async (data) => {
    try {
      const groupId = await createGroup.mutate({
        name: data.name,
        description: data.description,
        members: selectedMembers.map((member) => member.id),
      });

      toast.success("Group created");
      handleClose();
      onSuccess?.(groupId);
    } catch (error) {
      toast.error("Failed to create group: " + error.message);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create a group</DialogTitle>
          <DialogDescription>
            For flatmates, trips, events — anything you split more than once.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="name">Group name</Label>
            <Input
              id="name"
              placeholder="Goa trip"
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            {errors.name && (
              <p role="alert" className="text-sm text-negative">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              placeholder="What is this group for?"
              {...register("description")}
            />
          </div>

          <div className="space-y-2">
            <Label>Members</Label>
            <div className="flex flex-wrap gap-2">
              {currentUser && (
                <PersonChip user={currentUser} label="You" />
              )}
              {selectedMembers.map((member) => (
                <PersonChip
                  key={member.id}
                  user={member}
                  label={member.name}
                  onRemove={() =>
                    setSelectedMembers(
                      selectedMembers.filter((m) => m.id !== member.id)
                    )
                  }
                />
              ))}
              <UserSearch
                label="Add member"
                excludeIds={selectedMembers.map((m) => m.id)}
                onSelect={(user) =>
                  setSelectedMembers([...selectedMembers, user])
                }
              />
            </div>
            {selectedMembers.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Add at least one other person.
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || selectedMembers.length === 0}
            >
              {isSubmitting ? "Creating..." : "Create group"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
