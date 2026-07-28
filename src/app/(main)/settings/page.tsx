import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { SettingsClient } from "@/components/settings/settings-client";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      avatarUrl: true,
      coverImageUrl: true,
      bio: true,
      role: true,
      sport: true,
      position: true,
      location: true,
      phone: true,
      website: true,
      subscriptionTier: true,
    },
  });

  if (!dbUser) redirect("/sign-in");

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <SettingsClient user={dbUser} />
      </div>
    </div>
  );
}
