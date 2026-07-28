"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Users,
  Briefcase,
  MessageSquare,
  Bell,
  Search,
  Trophy,
  Radar,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SIDEBAR_NAV_ITEMS, SCOUT_NAV_ITEMS, COACH_NAV_ITEMS, ORGANIZER_NAV_ITEMS } from "@/lib/constants";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface SidebarUser {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  role: string;
  sport: string | null;
}

interface SidebarProps {
  user: SidebarUser;
  isOpen?: boolean;
  onClose?: () => void;
}

const iconMap: Record<string, LucideIcon> = {
  Home,
  Users,
  Briefcase,
  MessageSquare,
  Bell,
  Search,
  Trophy,
  Radar,
};

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();

  const roleLabel = user.role.replace("_", " ");

  const navItems = user.role === "SCOUT"
    ? SCOUT_NAV_ITEMS
    : user.role === "COACH"
      ? COACH_NAV_ITEMS
      : user.role === "TOURNAMENT_ORGANIZER"
        ? ORGANIZER_NAV_ITEMS
        : SIDEBAR_NAV_ITEMS;

  return (
    <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-background border-r border-border overflow-y-auto hidden lg:block">
      <div className="p-4">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary mb-4">
          <Avatar
            src={user.avatarUrl ?? undefined}
            alt={user.name ?? "User"}
            size="md"
            fallback={user.name ?? "U"}
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">
              {user.name ?? "Unnamed User"}
            </p>
            <Badge variant="secondary" size="sm" className="mt-0.5">
              {roleLabel}
            </Badge>
            {user.sport && (
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {user.sport}
              </p>
            )}
          </div>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const IconComponent = iconMap[item.icon];
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                )}
              >
                {IconComponent && <IconComponent className="h-5 w-5 shrink-0" />}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 space-y-1">
          <Link
            href="/settings"
            className={cn(
              "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
              pathname === "/settings"
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
            )}
          >
            <Settings className="h-5 w-5 shrink-0" />
            Settings
          </Link>
        </div>
      </div>
    </aside>
  );
}

function Settings({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
