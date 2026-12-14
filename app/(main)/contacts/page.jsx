"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Plus, Search, UserRound, Users } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState, PageSkeleton } from "@/components/shared/states";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import { useConvexQuery } from "@/hooks/use-convex-query";
import { CreateGroupModal } from "./components/create-group-modal";

function Row({ href, media, title, subtitle }) {
  return (
    <li>
      <Link
        href={href}
        className="-mx-2 flex items-center gap-3 rounded-md px-2 py-2.5 transition-colors hover:bg-accent"
      >
        {media}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{title}</span>
          <span className="block truncate text-sm text-muted-foreground">
            {subtitle}
          </span>
        </span>
        <ChevronRight className="size-4 text-muted-foreground" />
      </Link>
    </li>
  );
}

function Contacts() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsNewGroup = searchParams.get("createGroup") === "true";

  const { data, isLoading } = useConvexQuery(api.contacts.getAllContacts);

  // Drop the parameter once the dialog it asked for is dismissed.
  const closeModal = () => {
    setIsModalOpen(false);
    if (wantsNewGroup) router.replace("/contacts");
  };

  useEffect(() => {
    document.title = "Contacts · Splitr";
  }, []);

  if (isLoading) return <PageSkeleton />;

  const { users, groups } = data || { users: [], groups: [] };
  const needle = filter.trim().toLowerCase();
  const matches = (...fields) =>
    fields.some((field) => field?.toLowerCase().includes(needle));
  const people = users.filter((u) => matches(u.name, u.email));
  const shownGroups = groups.filter((g) => matches(g.name, g.description));

  return (
    <div>
      <PageHeader
        title="Contacts"
        description="Everyone you share costs with."
        actions={
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus />
            Create group
          </Button>
        }
      />

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Filter people and groups"
          placeholder="Filter people and groups"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>People ({people.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {people.length === 0 ? (
              <EmptyState
                icon={UserRound}
                title={needle ? "No matching people" : "No contacts yet"}
                description={
                  needle
                    ? undefined
                    : "Add an expense with someone to see them here."
                }
              />
            ) : (
              <ul>
                {people.map((user) => (
                  <Row
                    key={user.id}
                    href={`/person/${user.id}`}
                    media={<UserAvatar user={user} className="size-10" />}
                    title={user.name}
                    subtitle={user.email}
                  />
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Groups ({shownGroups.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {shownGroups.length === 0 ? (
              <EmptyState
                icon={Users}
                title={needle ? "No matching groups" : "No groups yet"}
                description={
                  needle
                    ? undefined
                    : "Create a group to start tracking shared expenses."
                }
              />
            ) : (
              <ul>
                {shownGroups.map((group) => (
                  <Row
                    key={group.id}
                    href={`/groups/${group.id}`}
                    media={
                      <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                        <Users className="size-[18px]" />
                      </span>
                    }
                    title={group.name}
                    subtitle={`${group.memberCount} members`}
                  />
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <CreateGroupModal
        isOpen={isModalOpen || wantsNewGroup}
        onClose={closeModal}
        onSuccess={(groupId) => router.push(`/groups/${groupId}`)}
      />
    </div>
  );
}

export default function ContactsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Contacts />
    </Suspense>
  );
}
