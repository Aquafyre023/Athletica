import Link from "next/link";
import {
  Building2,
  MapPin,
  Clock,
  Users,
  DollarSign,
} from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import type { JobWithPoster } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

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

interface JobCardProps {
  job: JobWithPoster;
}

export function JobCard({ job }: JobCardProps) {
  const timeAgo = formatDistanceToNowStrict(new Date(job.createdAt), {
    addSuffix: true,
  });

  const salary = formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <Link
              href={`/jobs/${job.id}`}
              className="text-base font-semibold text-foreground hover:text-primary transition-colors line-clamp-1"
            >
              {job.title}
            </Link>
            <div className="flex items-center gap-1.5 mt-1 text-sm text-muted-foreground">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">{job.company}</span>
            </div>
            {job.location && (
              <div className="flex items-center gap-1.5 mt-1 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span className="truncate">{job.location}</span>
              </div>
            )}
          </div>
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

        {salary && (
          <div className="flex items-center gap-1.5 mt-3 text-sm text-green-700 font-medium">
            <DollarSign className="h-3.5 w-3.5" />
            {salary}
          </div>
        )}
      </CardContent>

      <CardFooter className="px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {timeAgo}
          </span>
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {job._count?.applications ?? 0} applicant{job._count?.applications === 1 ? "" : "s"}
          </span>
        </div>
        <Link
          href={`/jobs/${job.id}`}
          className="text-sm font-medium text-primary hover:underline"
        >
          View Details
        </Link>
      </CardFooter>
    </Card>
  );
}
