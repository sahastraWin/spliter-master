"use client";

import { useParams, useRouter } from "next/navigation";
import { Users } from "lucide-react";
import { BackButton, PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/states";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/convex/_generated/api";
import { useConvexQuery } from "@/hooks/use-convex-query";
import SettlementForm from "./components/settlement-form";

export default function SettlementPage() {
  const router = useRouter();
  const { type, id } = useParams();

  const { data, isLoading } = useConvexQuery(
    api.settlements.getSettlementData,
    { entityType: type, entityId: id }
  );

  if (isLoading) return <PageSkeleton className="mx-auto max-w-lg" />;

  const name = type === "user" ? data?.counterpart?.name : data?.group?.name;

  const handleSuccess = () =>
    router.push(type === "user" ? `/person/${id}` : `/groups/${id}`);

  return (
    <div className="mx-auto max-w-lg">
      <BackButton />
      <PageHeader
        title="Settle up"
        description={`Record a payment ${type === "user" ? "with" : "in"} ${name}`}
        media={
          type === "user" ? (
            <UserAvatar user={data?.counterpart} className="size-14" />
          ) : (
            <span className="flex size-14 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Users className="size-6" />
            </span>
          )
        }
      />

      <Card>
        <CardContent>
          <SettlementForm
            entityType={type}
            entityData={data}
            onSuccess={handleSuccess}
          />
        </CardContent>
      </Card>
    </div>
  );
}
