"use client";

import * as React from "react";
import { notFound, useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Building2,
  Clock,
  Users,
  DollarSign,
  Calendar,
  Star,
} from "lucide-react";
import { formatDistanceToNowStrict, format } from "date-fns";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { JobApplyButton } from "@/components/jobs/job-apply-button";
import type { JobWithPoster } from "@/types";

const TYPE_COLORS: Record<string, string> = {
  FULL_TIME: "bg-green-500/15 text-green-400",
  PART_TIME: "bg-blue-500/15 text-blue-400",
  CONTRACT: "bg-yellow-500/15 text-yellow-400",
  INTERNSHIP: "bg-purple-500/15 text-purple-400",
  VOLUNTEER: "bg-muted text-muted-foreground",
};

const TYPE_LABELS: Record<string, string> = {
  FULL_TIME: "Full Time",
  PART_TIME: "Part Time",
  CONTRACT: "Contract",
  INTERNSHIP: "Internship",
  VOLUNTEER: "Volunteer",
};

const CATEGORY_LABELS: Record<string, string> = {
  COACHING: "Coaching",
  SCOUTING: "Scouting",
  MEDICAL: "Medical",
  MEDIA: "Media",
  MANAGEMENT: "Management",
  TRAINING: "Training",
  FACILITY: "Facility",
};

function formatSalary(min?: number | null, max?: number | null, currency?: string | null) {
  const cur = currency ?? "USD";
  const symbols: Record<string, string> = { USD: "$", EUR: "\u20AC", GBP: "\u00A3" };
  const symbol = symbols[cur] ?? "$";

  const formatK = (val: number) => {
    if (val >= 1000) return `${symbol}${Math.round(val / 1000)}K`;
    return `${symbol}${val}`;
  };

  if (min && max) return `${formatK(min)} - ${formatK(max)}`;
  if (min) return `From ${formatK(min)}`;
  if (max) return `Up to ${formatK(max)}`;
  return null;
}

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id);

  const [job, setJob] = React.useState<JobWithPoster | null>(null);
  const [hasApplied, setHasApplied] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [notFoundState, setNotFoundState] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    setLoading(true);

    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!alive) return;
      if (!user) {
        router.replace("/sign-in");
        return;
      }

      const { data: jobData, error } = await supabase
        .from("jobs")
        .select("*, poster:posterId(id, name, avatarUrl, role, team)")
        .eq("id", id)
        .single();
      if (!alive) return;
      if (error || !jobData) {
        setNotFoundState(true);
        setLoading(false);
        return;
      }

      const { count: applications } = await supabase
        .from("job_applications")
        .select("*", { count: "exact", head: true })
        .eq("jobId", id);

      const { data: application } = await supabase
        .from("job_applications")
        .select("id")
        .eq("jobId", id)
        .eq("applicantId", user.id)
        .maybeSingle();

      if (!alive) return;
      setJob({
        ...jobData,
        poster: jobData.poster,
        _count: { applications: applications ?? 0 },
      } as JobWithPoster);
      setHasApplied(!!application);
      setLoading(false);
    }

    load();

    return () => {
      alive = false;
    };
  }, [id, router]);

  if (notFoundState) notFound();

  if (loading || !job) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
        <div className="h-4 w-24 bg-muted rounded" />
        <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
          <div className="p-6 space-y-4">
            <div className="h-7 w-2/3 bg-muted rounded" />
            <div className="h-4 w-1/2 bg-muted rounded" />
            <div className="h-4 w-1/3 bg-muted rounded" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6 space-y-3">
              <div className="h-5 w-40 bg-muted rounded" />
              <div className="h-3 w-full bg-muted rounded" />
              <div className="h-3 w-full bg-muted rounded" />
              <div className="h-3 w-2/3 bg-muted rounded" />
            </div>
          </div>
          <div className="space-y-4">
            <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6 space-y-3">
              <div className="h-5 w-32 bg-muted rounded" />
              <div className="h-3 w-full bg-muted rounded" />
              <div className="h-3 w-full bg-muted rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const salary = formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency);
  const timeAgo = formatDistanceToNowStrict(new Date(job.createdAt), {
    addSuffix: true,
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        href="/jobs"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Jobs
      </Link>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-foreground">{job.title}</h1>

              <div className="flex items-center gap-3 mt-2">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{job.company}</span>
                </div>
                {job.location && (
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{job.location}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mt-3">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${TYPE_COLORS[job.type] ?? "bg-muted text-muted-foreground"}`}
                >
                  {TYPE_LABELS[job.type] ?? job.type}
                </span>
                <span className="inline-flex items-center rounded-full bg-indigo-500/15 text-indigo-400 px-2.5 py-0.5 text-xs font-medium">
                  {CATEGORY_LABELS[job.category] ?? job.category}
                </span>
                {job.sport && (
                  <span className="inline-flex items-center rounded-full bg-orange-500/15 text-orange-400 px-2.5 py-0.5 text-xs font-medium">
                    {job.sport}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Posted {timeAgo}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {job._count?.applications ?? 0} applicant{job._count?.applications === 1 ? "" : "s"}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2 shrink-0">
              {salary && (
                <div className="flex items-center gap-1 text-lg font-semibold text-green-700">
                  <DollarSign className="h-5 w-5" />
                  {salary}
                </div>
              )}
              <JobApplyButton job={job} hasApplied={hasApplied} />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Job Description</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                {job.description}
              </div>
            </CardContent>
          </Card>

          {job.requirements.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Requirements</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {job.requirements.map((req: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                      {req}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {job.benefits.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Benefits</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {job.benefits.map((benefit: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                      <Star className="h-4 w-4 text-yellow-500 mt-0.5 shrink-0" />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Job Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Employment Type</span>
                <span className="font-medium text-foreground">
                  {TYPE_LABELS[job.type] ?? job.type}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Category</span>
                <span className="font-medium text-foreground">
                  {CATEGORY_LABELS[job.category] ?? job.category}
                </span>
              </div>
              {job.sport && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Sport</span>
                  <span className="font-medium text-foreground">{job.sport}</span>
                </div>
              )}
              {job.location && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Location</span>
                  <span className="font-medium text-foreground">{job.location}</span>
                </div>
              )}
              {salary && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Salary</span>
                  <span className="font-medium text-green-700">{salary}</span>
                </div>
              )}
              {job.deadline && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Deadline</span>
                  <span className="font-medium text-foreground">
                    {format(new Date(job.deadline), "MMM d, yyyy")}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Posted</span>
                <span className="font-medium text-foreground">{timeAgo}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Posted By</CardTitle>
            </CardHeader>
            <CardContent>
              <Link
                href={`/profile/${job.poster.id}`}
                className="flex items-center gap-3 hover:bg-accent/50 -mx-2 px-2 py-1 rounded-lg transition-colors"
              >
                <Avatar
                  src={job.poster.avatarUrl ?? undefined}
                  alt={job.poster.name ?? "User"}
                  size="md"
                  fallback={job.poster.name ?? "U"}
                />
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {job.poster.name ?? "Unnamed User"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {job.poster.role.charAt(0) + job.poster.role.slice(1).toLowerCase()}
                    {job.poster.team && ` · ${job.poster.team}`}
                  </p>
                </div>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
