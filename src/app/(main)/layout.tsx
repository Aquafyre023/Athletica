import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { MainLayout } from "@/components/layout/main-layout";

export default async function MainAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in");
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, isOnboarded: true },
  });

  if (dbUser && !dbUser.isOnboarded) {
    redirect("/onboarding");
  }

  const fullUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
      email: true,
      role: true,
      sport: true,
    },
  });

  if (!fullUser) {
    redirect("/onboarding");
  }

  return (
    <MainLayout
      user={{
        id: fullUser.id,
        name: fullUser.name,
        avatarUrl: fullUser.avatarUrl,
        email: fullUser.email,
        role: fullUser.role,
        sport: fullUser.sport,
      }}
    >
      {children}
    </MainLayout>
  );
}
