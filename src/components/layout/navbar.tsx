"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Trophy,
  Search,
  Bell,
  MessageSquare,
  Menu,
  ChevronDown,
  User,
  Settings,
  LogOut,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu } from "@/components/ui/dropdown-menu";

interface NavbarUser {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  email: string;
}

interface NavbarProps {
  user: NavbarUser;
  onMenuToggle?: () => void;
}

export function Navbar({ user, onMenuToggle }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = React.useState("");
  const supabase = createClient();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/sign-in");
  };

  const dropdownItems = [
    {
      label: "My Profile",
      icon: User,
      onClick: () => router.push(`/profile/${user.id}`),
    },
    {
      label: "Settings",
      icon: Settings,
      onClick: () => router.push("/settings"),
    },
    { label: "", divider: true },
    {
      label: "Sign Out",
      icon: LogOut,
      onClick: handleSignOut,
      destructive: true,
    },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-background/95 backdrop-blur-xl border-b border-border z-40">
      <div className="flex items-center justify-between h-full px-4 lg:px-6">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/feed" className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 gradient-bg rounded-lg flex items-center justify-center">
              <Trophy className="h-4 w-4 text-white" />
            </div>
            <span className="text-xl font-bold text-foreground hidden sm:block">
              Athletica
            </span>
          </Link>
        </div>

        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-md mx-8"
        >
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search athletes, coaches, tournaments..."
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-border bg-secondary text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
            />
          </div>
        </form>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/notifications"
            className="relative p-2.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
          >
            <Bell className="h-5 w-5" />
          </Link>

          <Link
            href="/messages"
            className="relative p-2.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
          >
            <MessageSquare className="h-5 w-5" />
          </Link>

          <div className="hidden sm:block ml-1">
            <DropdownMenu
              trigger={
                <button className="flex items-center gap-2 p-1 rounded-lg hover:bg-accent/50 transition-colors">
                  <Avatar
                    src={user.avatarUrl ?? undefined}
                    alt={user.name ?? user.email}
                    size="sm"
                    fallback={user.name ?? user.email}
                  />
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
              }
              items={dropdownItems}
            />
          </div>
        </div>
      </div>
    </nav>
  );
}
