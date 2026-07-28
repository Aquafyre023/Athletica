import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { JobCreateClient } from "@/components/jobs/job-create-client";

export default async function NewJobPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <JobCreateClient userId={user.id} />
      </div>
    </div>
  );
}
