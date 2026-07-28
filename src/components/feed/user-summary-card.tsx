"use client";

import * as React from "react";
import Link from "next/link";
import { MapPin, Users, FileText, ExternalLink } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface UserSummaryCardProps {
  user: {
    id: string;
    name: string | null;
    avatarUrl: string | null;
    role: string;
    sport: string | null;
    team: string | null;
    location: string | null;
    position?: string | null;
    subscriptionTier?: string;
  };
  stats: {
    connections: number;
    posts: number;
  };
}

export function UserSummaryCard({ user, stats }: UserSummaryCardProps) {
  const roleLabel =
    user.role.charAt(0) + user.role.slice(1).toLowerCase().replace(/_/g, " ");

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden sticky top-24">
      <div className="h-20 gradient-bg" />
      <div className="-mt-8 px-6 pb-6">
        <div className="flex flex-col items-center text-center">
          <Avatar
            src={user.avatarUrl ?? undefined}
            alt={user.name ?? "User"}
            size="lg"
            fallback={user.name ?? "U"}
            className="ring-4 ring-card"
          />
          <h3 className="mt-3 text-lg font-semibold text-foreground">
            {user.name ?? "Unnamed User"}
          </h3>
          <Badge variant="secondary" size="sm" className="mt-1">
            {roleLabel}
          </Badge>
          {user.sport && (
            <p className="text-sm text-muted-foreground mt-1">{user.sport}</p>
          )}
          {user.team && (
            <p className="text-xs text-muted-foreground/70 mt-0.5">{user.team}</p>
          )}
          {user.location && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
              <MapPin className="h-3 w-3" />
              {user.location}
            </div>
          )}
        </div>

        <div className="border-t border-border mt-4 pt-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Users className="h-4 w-4" />
              Connections
            </div>
            <span className="font-semibold text-foreground">{stats.connections}</span>
          </div>
          <div className="flex items-center justify-between text-sm mt-2">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <FileText className="h-4 w-4" />
              Posts
            </div>
            <span className="font-semibold text-foreground">{stats.posts}</span>
          </div>
        </div>

        <Link
          href={`/profile/${user.id}`}
          className="mt-4 flex items-center justify-center gap-2 w-full py-2 px-4 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors"
        >
          View Profile
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
