"use client";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { User } from "shared-types";

function icon(deviceType: User["deviceType"]) {
  if (deviceType === "mobile") return "MOBILE";
  if (deviceType === "tablet") return "TABLET";
  return "DESKTOP";
}

export function UserCard({
  user,
  isSelf,
  disabled,
  onPick,
}: {
  user: User;
  isSelf?: boolean;
  disabled?: boolean;
  onPick: (user: User) => void;
}) {
  return (
    <button
      disabled={isSelf || disabled}
      onClick={() => onPick(user)}
      className="w-full text-left disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Card className="h-full transition hover:border-teal-400/60">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xl">{icon(user.deviceType)}</span>
          <Badge variant="online">Online</Badge>
        </div>
        <div className="font-medium">{isSelf ? "You" : user.name}</div>
        <div className="text-xs text-muted">{user.deviceType}</div>
      </Card>
    </button>
  );
}
