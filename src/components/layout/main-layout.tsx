"use client";

import * as React from "react";
import { Navbar } from "./navbar";
import { Sidebar } from "./sidebar";
import { MobileSidebar } from "./mobile-sidebar";

interface MainLayoutUser {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  email: string;
  role: string;
  sport: string | null;
}

interface MainLayoutProps {
  user: MainLayoutUser;
  children: React.ReactNode;
}

export function MainLayout({ user, children }: MainLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Navbar
        user={{
          id: user.id,
          name: user.name,
          avatarUrl: user.avatarUrl,
          email: user.email,
        }}
        onMenuToggle={() => setMobileMenuOpen(true)}
      />
      <Sidebar user={user} />
      <MobileSidebar
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        user={user}
      />
      <main className="pt-16 lg:pl-64">
        <div className="max-w-4xl mx-auto px-4 py-6">{children}</div>
      </main>
    </div>
  );
}
