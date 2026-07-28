import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { MyTournamentsClient } from "@/components/tournaments/my-tournaments";

export default async function MyTournamentsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, role: true },
  });

  if (!dbUser || dbUser.role !== "TOURNAMENT_ORGANIZER") {
    redirect("/tournaments");
  }

  const tournaments = await prisma.tournament.findMany({
    where: { organizerId: user.id },
    include: {
      _count: { select: { registrations: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <MyTournamentsClient tournaments={tournaments} />
    </div>
  );
}
