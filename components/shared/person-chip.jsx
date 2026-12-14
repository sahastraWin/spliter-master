import { X } from "lucide-react";
import { UserAvatar } from "@/components/shared/user-avatar";

export function PersonChip({ user, label, onRemove }) {
  return (
    <span className="inline-flex h-9 items-center gap-2 rounded-full bg-secondary pl-1.5 pr-3 text-sm font-medium text-secondary-foreground">
      <UserAvatar user={user} className="size-6" />
      {label}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${label}`}
          className="-mr-2 flex size-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
    </span>
  );
}
