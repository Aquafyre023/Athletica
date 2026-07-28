import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getJobs } from "@/actions/job";
import { Button } from "@/components/ui/button";
import { JobCard } from "@/components/jobs/job-card";
import { JobFilters } from "@/components/jobs/job-filters";

interface JobsPageProps {
  searchParams: Promise<{
    query?: string;
    type?: string;
    category?: string;
    sport?: string;
    page?: string;
  }>;
}

export default async function JobsPage({ searchParams }: JobsPageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const page = params.page ? parseInt(params.page, 10) : 1;

  const result = await getJobs({
    query: params.query,
    type: params.type as "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP" | "VOLUNTEER" | undefined,
    category: params.category as "COACHING" | "SCOUTING" | "MEDICAL" | "MEDIA" | "MANAGEMENT" | "TRAINING" | "FACILITY" | undefined,
    sport: params.sport,
    page,
    pageSize: 12,
  });

  const totalPages = result.totalPages;
  const currentPage = result.page;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Sports Jobs & Opportunities</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {result.total} job{result.total === 1 ? "" : "s"} available
          </p>
        </div>
        <Link href="/jobs/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Post a Job
          </Button>
        </Link>
      </div>

      <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
        <JobFilters />
      </div>

      {result.data.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center mb-4">
            <svg
              className="h-8 w-8 text-muted-foreground"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-foreground">No jobs found</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {params.query || params.type || params.category || params.sport
              ? "Try adjusting your filters or search terms."
              : "Be the first to post a job opportunity."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {result.data.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {currentPage > 1 && (
            <Link
              href={`/jobs?${new URLSearchParams({
                ...(params.query ? { query: params.query } : {}),
                ...(params.type ? { type: params.type } : {}),
                ...(params.category ? { category: params.category } : {}),
                ...(params.sport ? { sport: params.sport } : {}),
                page: String(currentPage - 1),
              }).toString()}`}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-accent/50"
            >
              Previous
            </Link>
          )}
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(
                (p) =>
                  p === 1 ||
                  p === totalPages ||
                  Math.abs(p - currentPage) <= 2
              )
              .reduce<(number | "ellipsis")[]>((acc, p, idx, arr) => {
                if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
                  acc.push("ellipsis");
                }
                acc.push(p);
                return acc;
              }, [])
              .map((item, idx) =>
                item === "ellipsis" ? (
                  <span key={`ellipsis-${idx}`} className="px-2 text-muted-foreground">
                    ...
                  </span>
                ) : (
                  <Link
                    key={item}
                    href={`/jobs?${new URLSearchParams({
                      ...(params.query ? { query: params.query } : {}),
                      ...(params.type ? { type: params.type } : {}),
                      ...(params.category ? { category: params.category } : {}),
                      ...(params.sport ? { sport: params.sport } : {}),
                      page: String(item),
                    }).toString()}`}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                      item === currentPage
                        ? "bg-primary text-white"
                        : "border border-border bg-card text-foreground hover:bg-accent/50"
                    }`}
                  >
                    {item}
                  </Link>
                )
              )}
          </div>
          {currentPage < totalPages && (
            <Link
              href={`/jobs?${new URLSearchParams({
                ...(params.query ? { query: params.query } : {}),
                ...(params.type ? { type: params.type } : {}),
                ...(params.category ? { category: params.category } : {}),
                ...(params.sport ? { sport: params.sport } : {}),
                page: String(currentPage + 1),
              }).toString()}`}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-accent/50"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
