import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function UserAvatar({ user, className }) {
  return (
    <Avatar className={cn("size-9", className)}>
      <AvatarImage src={user?.imageUrl} alt="" />
      <AvatarFallback className="bg-accent text-xs font-semibold uppercase text-accent-foreground">
        {user?.name?.charAt(0) || "?"}
      </AvatarFallback>
    </Avatar>
  );
}
