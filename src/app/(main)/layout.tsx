import { redirect } from "next/navigation";
import { getSessionUser, getDbUser } from "@/lib/session";
import { MainLayout } from "@/components/layout/main-layout";

export default async function MainAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/sign-in");
  }

  const fullUser = await getDbUser(user.id);

  if (!fullUser || !fullUser.isOnboarded) {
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
