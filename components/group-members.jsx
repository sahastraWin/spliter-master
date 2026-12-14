"use client";

import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { api } from "@/convex/_generated/api";
import { useConvexQuery } from "@/hooks/use-convex-query";

export function GroupMembers({ members }) {
  const { data: currentUser } = useConvexQuery(api.users.getCurrentUser);

  if (!members || members.length === 0) {
    return (
      <p className="py-4 text-center text-muted-foreground">
        No members in this group
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {members.map((member) => (
        <li key={member.id} className="flex items-center gap-3">
          <UserAvatar user={member} className="size-8" />
          <span className="min-w-0 flex-1 truncate text-sm font-medium">
            {member.id === currentUser?._id ? "You" : member.name}
          </span>
          {member.role === "admin" && <Badge variant="secondary">Admin</Badge>}
        </li>
      ))}
    </ul>
  );
}
