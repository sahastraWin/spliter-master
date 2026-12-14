"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { api } from "@/convex/_generated/api";
import { useConvexQuery } from "@/hooks/use-convex-query";

/** "Add person" button that searches registered users by name or email. */
export function UserSearch({ label, excludeIds = [], onSelect }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { data: results, isLoading } = useConvexQuery(api.users.searchUsers, {
    query,
  });

  const matches =
    query.length < 2
      ? []
      : (results ?? []).filter((user) => !excludeIds.includes(user.id));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-full border-dashed"
        >
          <UserPlus />
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[min(20rem,calc(100vw-2rem))] p-0" align="start">
        {/* The server already filtered, so cmdk must not filter again. */}
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search by name or email..."
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            <CommandEmpty>
              <span className="text-muted-foreground">
                {query.length < 2
                  ? "Type at least 2 characters"
                  : isLoading
                    ? "Searching..."
                    : "No users found. They need a Splitr account first."}
              </span>
            </CommandEmpty>
            {matches.length > 0 && (
              <CommandGroup heading="People">
                {matches.map((user) => (
                  <CommandItem
                    key={user.id}
                    value={user.id}
                    onSelect={() => {
                      onSelect(user);
                      setQuery("");
                      setOpen(false);
                    }}
                  >
                    <UserAvatar user={user} className="size-7" />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm">{user.name}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </span>
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
