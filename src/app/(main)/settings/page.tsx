"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SettingsClient } from "@/components/settings/settings-client";

export default function SettingsPage() {
  const supabase = createClient();
  const router = useRouter();
  const [dbUser, setDbUser] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let alive = true;

    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!alive) return;
      if (!user) {
        router.replace("/sign-in");
        return;
      }

      const { data: dbUserData } = await supabase
        .from("users")
        .select(
          "id, name, email, avatarUrl, coverImageUrl, bio, role, sport, position, location, phone, website, subscriptionTier"
        )
        .eq("id", user.id)
        .single();
      if (!alive) return;
      if (!dbUserData) {
        router.replace("/sign-in");
        return;
      }

      setDbUser(dbUserData);
      setLoading(false);
    })();

    return () => {
      alive = false;
    };
  }, [router, supabase]);

  if (loading || !dbUser) {
    return (
      <div className="min-h-screen bg-[#0a0a0f]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          <div className="h-8 w-32 bg-gray-800 rounded animate-pulse" />
          <div className="h-4 w-56 bg-gray-800 rounded mt-2 animate-pulse" />
          <div className="mt-6 h-96 rounded-xl border border-gray-800 bg-gray-900 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <SettingsClient user={dbUser} />
      </div>
    </div>
  );
}
