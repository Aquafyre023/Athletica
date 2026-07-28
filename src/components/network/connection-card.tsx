"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UserPlus, Check, X, MessageSquare, MoreHorizontal } from "lucide-react";
import { sendConnectionRequest, acceptConnectionRequest, declineConnectionRequest } from "@/actions/connection";

interface ConnectionCardProps {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  role: string;
  sport: string | null;
  team: string | null;
  mode: "message" | "pending" | "suggestion" | "connected";
  connectionId?: string;
}

export function ConnectionCard({
  id,
  name,
  avatarUrl,
  role,
  sport,
  team,
  mode,
  connectionId,
}: ConnectionCardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [actionState, setActionState] = useState<"idle" | "done">(mode === "pending" ? "idle" : mode === "suggestion" ? "idle" : "done");

  const roleLabel = role.charAt(0) + role.slice(1).toLowerCase();

  const roleVariant = (() => {
    switch (role) {
      case "ATHLETE":
        return "default" as const;
      case "COACH":
        return "info" as const;
      case "SCOUT":
        return "success" as const;
      case "AGENT":
        return "warning" as const;
      default:
        return "secondary" as const;
    }
  })();

  const handleConnect = () => {
    startTransition(async () => {
      const result = await sendConnectionRequest(id);
      if (!result.error) {
        setActionState("done");
      }
    });
  };

  const handleAccept = () => {
    if (!connectionId) return;
    startTransition(async () => {
      const result = await acceptConnectionRequest(connectionId);
      if (!result.error) {
        setActionState("done");
      }
    });
  };

  const handleDecline = () => {
    if (!connectionId) return;
    startTransition(async () => {
      const result = await declineConnectionRequest(connectionId);
      if (!result.error) {
        setActionState("done");
      }
    });
  };

  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <Link href={`/profile/${id}`}>
          <Avatar
            src={avatarUrl ?? undefined}
            alt={name ?? "User"}
            size="md"
            fallback={name ?? "U"}
          />
        </Link>
        <div className="flex-1 min-w-0">
          <Link
            href={`/profile/${id}`}
            className="text-sm font-semibold text-foreground hover:underline truncate block"
          >
            {name ?? "Unnamed User"}
          </Link>
          <Badge variant={roleVariant} size="sm" className="mt-1">
            {roleLabel}
          </Badge>
          {(sport || team) && (
            <p className="text-xs text-muted-foreground mt-1 truncate">
              {[sport, team].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-border">
        {mode === "message" && (
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => router.push(`/messages?userId=${id}`)}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Message
          </Button>
        )}

        {mode === "pending" && actionState === "idle" && (
          <div className="flex gap-2">
            <Button
              size="sm"
              className="flex-1 bg-green-600 hover:bg-green-700"
              onClick={handleAccept}
              disabled={isPending}
            >
              <Check className="h-4 w-4 mr-2" />
              Accept
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={handleDecline}
              disabled={isPending}
            >
              <X className="h-4 w-4 mr-2" />
              Decline
            </Button>
          </div>
        )}

        {mode === "pending" && actionState === "done" && (
          <p className="text-sm text-muted-foreground text-center">Request handled</p>
        )}

        {mode === "suggestion" && actionState === "idle" && (
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={handleConnect}
            disabled={isPending}
          >
            <UserPlus className="h-4 w-4 mr-2" />
            {isPending ? "Sending..." : "Connect"}
          </Button>
        )}

        {mode === "suggestion" && actionState === "done" && (
          <p className="text-sm text-green-600 text-center font-medium">Request sent</p>
        )}

        {mode === "connected" && (
          <Button variant="ghost" size="sm" className="w-full text-muted-foreground">
            <MoreHorizontal className="h-4 w-4 mr-2" />
            Remove Connection
          </Button>
        )}
      </div>
    </Card>
  );
}
