"use client";

import { UserCard } from "./UserCard";
import type { User } from "shared-types";

export function UserList({
  users,
  mySocketId,
  transferLocked,
  onPick,
}: {
  users: User[];
  mySocketId: string;
  transferLocked: boolean;
  onPick: (u: User) => void;
}) {
  if (users.length === 0) {
    return <div className="rounded-xl border border-dashed border-line p-6 text-center text-muted">Waiting for others to join...</div>;
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {users.map((user) => (
        <UserCard
          key={user.socketId}
          user={user}
          isSelf={user.socketId === mySocketId}
          disabled={transferLocked}
          onPick={onPick}
        />
      ))}
    </div>
  );
}
