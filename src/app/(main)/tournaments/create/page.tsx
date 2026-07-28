import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { TournamentCreateClient } from "@/components/tournaments/tournament-create-client";

export default async function CreateTournamentPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, role: true },
  });

  if (!dbUser) redirect("/sign-in");
  if (dbUser.role !== "TOURNAMENT_ORGANIZER") redirect("/tournaments");

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <TournamentCreateClient userId={user.id} />
      </div>
    </div>
  );
}
