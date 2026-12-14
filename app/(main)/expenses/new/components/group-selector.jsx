"use client";

import { useState, useEffect } from "react";
import { useConvexQuery } from "@/hooks/use-convex-query";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import { Skeleton } from "@/components/shared/states";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function GroupSelector({ initialGroupId = "", onChange }) {
  const [selectedGroupId, setSelectedGroupId] = useState(initialGroupId);

  // Single query to get all data we need
  const { data, isLoading } = useConvexQuery(
    api.groups.getGroupOrMembers,
    selectedGroupId ? { groupId: selectedGroupId } : {}
  );

  // When group data changes, notify parent
  useEffect(() => {
    if (data?.selectedGroup && onChange) {
      onChange(data.selectedGroup);
    }
  }, [data, onChange]);

  if (isLoading) return <Skeleton className="h-11 w-full" />;

  if (!data?.groups || data.groups.length === 0) {
    return (
      <p className="rounded-md bg-warning-soft p-3 text-sm text-warning">
        You need a group before adding a group expense.{" "}
        <Link href="/contacts?createGroup=true" className="font-semibold underline">
          Create one
        </Link>
      </p>
    );
  }

  return (
    <Select value={selectedGroupId} onValueChange={setSelectedGroupId}>
      <SelectTrigger id="group" className="w-full">
        <SelectValue placeholder="Select a group" />
      </SelectTrigger>
      <SelectContent>
        {data.groups.map((group) => (
          <SelectItem key={group.id} value={group.id}>
            <span>{group.name}</span>
            <span className="text-xs text-muted-foreground">
              {group.memberCount} members
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
