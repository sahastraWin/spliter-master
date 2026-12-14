"use client";

import { PersonChip } from "@/components/shared/person-chip";
import { UserSearch } from "@/components/shared/user-search";

export function ParticipantSelector({
  participants,
  currentUserId,
  onParticipantsChange,
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {participants.map((participant) => {
        const isMe = participant.id === currentUserId;
        return (
          <PersonChip
            key={participant.id}
            user={participant}
            label={isMe ? "You" : participant.name || participant.email}
            onRemove={
              isMe
                ? undefined
                : () =>
                    onParticipantsChange(
                      participants.filter((p) => p.id !== participant.id)
                    )
            }
          />
        );
      })}

      {participants.length < 2 && (
        <UserSearch
          label="Add person"
          excludeIds={participants.map((p) => p.id)}
          onSelect={(user) => onParticipantsChange([...participants, user])}
        />
      )}
    </div>
  );
}
