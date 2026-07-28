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
  X,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SIDEBAR_NAV_ITEMS, SCOUT_NAV_ITEMS, COACH_NAV_ITEMS, ORGANIZER_NAV_ITEMS } from "@/lib/constants";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface MobileSidebarUser {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  role: string;
  sport: string | null;
}

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  user: MobileSidebarUser;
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

export function MobileSidebar({ isOpen, onClose, user }: MobileSidebarProps) {
  const pathname = usePathname();

  const roleLabel = user.role.replace("_", " ");

  const navItems = user.role === "SCOUT"
    ? SCOUT_NAV_ITEMS
    : user.role === "COACH"
      ? COACH_NAV_ITEMS
      : user.role === "TOURNAMENT_ORGANIZER"
        ? ORGANIZER_NAV_ITEMS
        : SIDEBAR_NAV_ITEMS;

  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <div className="lg:hidden">
      <div
        className={cn(
          "fixed inset-0 bg-black/60 z-50 transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      <div
        className={cn(
          "fixed left-0 top-0 h-full w-72 bg-background z-50 transform transition-transform duration-300 ease-in-out border-r border-border",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <span className="text-lg font-bold text-foreground">Menu</span>
          <button
            onClick={onClose}
            className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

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
                pathname === item.href ||
                pathname.startsWith(item.href + "/");

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                  )}
                >
                  {IconComponent && (
                    <IconComponent className="h-5 w-5 shrink-0" />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 space-y-1">
            <Link
              href="/settings"
              onClick={onClose}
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
      </div>
    </div>
  );
}
