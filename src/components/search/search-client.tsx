"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search as SearchIcon,
  Filter,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SPORTS } from "@/lib/constants";
import {
  Building2,
  MapPin,
  Clock,
  Users,
  DollarSign,
  Trophy,
} from "lucide-react";
import { format, formatDistanceToNowStrict } from "date-fns";
import { JOB_CATEGORIES } from "@/lib/constants";
import type {
  JobWithPoster,
  PostWithAuthor,
  User,
  Profile,
  TournamentWithOrganizer,
} from "@/types";

type SearchResultUser = User & {
  profile: Pick<Profile, "headline" | "skills"> | null;
};

interface SearchClientProps {
  initialQuery: string;
  initialTab: string;
  peopleResults: SearchResultUser[];
  jobResults: JobWithPoster[];
  tournamentResults: TournamentWithOrganizer[];
  totalCounts: { people: number; jobs: number; tournaments: number };
  initialSport: string;
  initialRole: string;
  initialLocation: string;
}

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

const ROLE_OPTIONS = [
  { value: "ATHLETE", label: "Athlete" },
  { value: "COACH", label: "Coach" },
  { value: "SCOUT", label: "Scout" },
  { value: "TOURNAMENT_ORGANIZER", label: "Organizer" },
];

const GRADIENTS = [
  "from-blue-600 to-purple-600",
  "from-emerald-600 to-teal-600",
  "from-orange-600 to-red-600",
  "from-pink-600 to-rose-600",
  "from-indigo-600 to-blue-600",
  "from-yellow-600 to-orange-600",
];

function getGradient(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}

export function SearchClient({
  initialQuery,
  initialTab,
  peopleResults,
  jobResults,
  tournamentResults,
  totalCounts,
  initialSport,
  initialRole,
  initialLocation,
}: SearchClientProps) {
  const router = useRouter();
  const [searchInput, setSearchInput] = React.useState(initialQuery);
  const [activeTab, setActiveTab] = React.useState(initialTab);
  const [showFilters, setShowFilters] = React.useState(false);
  const [sportFilter, setSportFilter] = React.useState(initialSport);
  const [roleFilter, setRoleFilter] = React.useState(initialRole);
  const [locationFilter, setLocationFilter] = React.useState(initialLocation);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchInput.trim()) params.set("q", searchInput.trim());
    params.set("tab", activeTab);
    if (sportFilter) params.set("sport", sportFilter);
    if (roleFilter) params.set("role", roleFilter);
    if (locationFilter) params.set("location", locationFilter);
    router.push(`/search?${params.toString()}`);
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    const params = new URLSearchParams();
    if (initialQuery) params.set("q", initialQuery);
    params.set("tab", value);
    if (sportFilter) params.set("sport", sportFilter);
    if (roleFilter) params.set("role", roleFilter);
    if (locationFilter) params.set("location", locationFilter);
    router.push(`/search?${params.toString()}`);
  };

  const clearFilters = () => {
    setSportFilter("");
    setRoleFilter("");
    setLocationFilter("");
  };

  const hasFilters = sportFilter || roleFilter || locationFilter;
  const showEmptyState = !initialQuery;

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSearch}
        className="sticky top-0 z-10 bg-background pt-4 pb-2 border-b border-border"
      >
        <div className="flex gap-3">
          <div className="flex-1">
            <Input
              icon={SearchIcon}
              placeholder="Search athletes, coaches, tournaments, jobs..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              inputClassName="h-12 text-base bg-card border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="border-border text-muted-foreground hover:bg-secondary"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
            {hasFilters && (
              <span className="ml-2 h-2 w-2 rounded-full bg-primary" />
            )}
          </Button>
          <Button
            type="submit"
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
          >
            Search
          </Button>
        </div>

        {showFilters && (
          <div className="bg-card border border-border rounded-xl p-4 mt-3 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">
                  Sport
                </label>
                <select
                  value={sportFilter}
                  onChange={(e) => setSportFilter(e.target.value)}
                  className="w-full h-10 rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="">All Sports</option>
                  {SPORTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">
                  Role
                </label>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-full h-10 rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="">All Roles</option>
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">
                  Location
                </label>
                <input
                  type="text"
                  placeholder="Any location"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="w-full h-10 rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm text-primary hover:text-primary/80 flex items-center gap-1"
              >
                <X className="h-3 w-3" />
                Clear all filters
              </button>
            )}
          </div>
        )}
      </form>

      {showEmptyState ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="h-20 w-20 rounded-full bg-secondary border border-border flex items-center justify-center mb-4">
            <SearchIcon className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground">
            Start typing to search...
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Find athletes, coaches, tournaments, and jobs in the sports world.
          </p>
        </div>
      ) : (
        <Tabs
          defaultValue={initialTab}
          value={activeTab}
          onChange={handleTabChange}
        >
          <TabsList>
            <TabsTrigger value="all">
              All
              <span className="ml-2 text-xs text-muted-foreground">
                {totalCounts.people +
                  totalCounts.jobs +
                  totalCounts.tournaments}
              </span>
            </TabsTrigger>
            <TabsTrigger value="people">
              Athletes & Coaches ({totalCounts.people})
            </TabsTrigger>
            <TabsTrigger value="jobs">
              Jobs ({totalCounts.jobs})
            </TabsTrigger>
            <TabsTrigger value="tournaments">
              Tournaments ({totalCounts.tournaments})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <div className="space-y-8 mt-4">
              {peopleResults.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                    People
                  </h3>
                  <div className="space-y-3">
                    {peopleResults.slice(0, 5).map((person) => (
                      <SearchPersonCard key={person.id} person={person} />
                    ))}
                  </div>
                </div>
              )}

              {jobResults.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                    Jobs
                  </h3>
                  <div className="space-y-3">
                    {jobResults.slice(0, 5).map((job) => (
                      <SearchJobCard key={job.id} job={job} />
                    ))}
                  </div>
                </div>
              )}

              {tournamentResults.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                    Tournaments
                  </h3>
                  <div className="space-y-3">
                    {tournamentResults.slice(0, 5).map((tournament) => (
                      <SearchTournamentCard
                        key={tournament.id}
                        tournament={tournament}
                      />
                    ))}
                  </div>
                </div>
              )}

              {peopleResults.length === 0 &&
                jobResults.length === 0 &&
                tournamentResults.length === 0 && (
                  <div className="py-12 text-center">
                    <p className="text-muted-foreground">
                      No results found matching &quot;{initialQuery}&quot;
                    </p>
                  </div>
                )}
            </div>
          </TabsContent>

          <TabsContent value="people">
            {peopleResults.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-muted-foreground">
                  No people found matching &quot;{initialQuery}&quot;
                </p>
              </div>
            ) : (
              <div className="space-y-3 mt-4">
                {peopleResults.map((person) => (
                  <SearchPersonCard key={person.id} person={person} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="jobs">
            {jobResults.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-muted-foreground">
                  No jobs found matching &quot;{initialQuery}&quot;
                </p>
              </div>
            ) : (
              <div className="space-y-3 mt-4">
                {jobResults.map((job) => (
                  <SearchJobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="tournaments">
            {tournamentResults.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-muted-foreground">
                  No tournaments found matching &quot;{initialQuery}&quot;
                </p>
              </div>
            ) : (
              <div className="space-y-3 mt-4">
                {tournamentResults.map((tournament) => (
                  <SearchTournamentCard
                    key={tournament.id}
                    tournament={tournament}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

function SearchPersonCard({ person }: { person: SearchResultUser }) {
  return (
    <Link key={person.id} href={`/profile/${person.id}`}>
      <Card className="bg-card border-border hover:border-muted-foreground/30 transition-colors cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <Avatar
              src={person.avatarUrl ?? undefined}
              alt={person.name ?? "User"}
              size="lg"
              fallback={person.name ?? "U"}
            />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground hover:text-primary">
                {person.name ?? "Unnamed User"}
              </h3>
              {person.profile?.headline && (
                <p className="text-sm text-muted-foreground truncate">
                  {person.profile.headline}
                </p>
              )}
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" size="sm">
                  {person.role.charAt(0) +
                    person.role.slice(1).toLowerCase()}
                </Badge>
                {person.sport && (
                  <span className="text-xs text-muted-foreground">
                    {person.sport}
                  </span>
                )}
                {person.location && (
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {person.location}
                  </span>
                )}
              </div>
              {person.profile?.skills &&
                person.profile.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {person.profile.skills.slice(0, 3).map((skill: string) => (
                      <span
                        key={skill}
                        className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground"
                      >
                        {skill}
                      </span>
                    ))}
                    {person.profile.skills.length > 3 && (
                      <span className="text-xs text-muted-foreground">
                        +{person.profile.skills.length - 3}
                      </span>
                    )}
                  </div>
                )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function SearchJobCard({ job }: { job: JobWithPoster }) {
  return (
    <Link key={job.id} href={`/jobs/${job.id}`}>
      <Card className="bg-card border-border hover:border-muted-foreground/30 transition-colors cursor-pointer">
        <CardContent className="p-4">
          <h3 className="font-semibold text-foreground hover:text-primary">
            {job.title}
          </h3>
          <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
            <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{job.company}</span>
            {job.location && (
              <>
                <span className="text-muted-foreground">·</span>
                <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                <span>{job.location}</span>
              </>
            )}
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${TYPE_COLORS[job.type] ?? "bg-muted text-muted-foreground"}`}
            >
              {TYPE_LABELS[job.type] ?? job.type}
            </span>
            <span className="inline-flex items-center rounded-full bg-indigo-500/15 text-indigo-400 px-2 py-0.5 text-xs font-medium">
              {JOB_CATEGORIES.find((c) => c.value === job.category)?.label ??
                job.category}
            </span>
          </div>
          {(job.salaryMin || job.salaryMax) && (
            <div className="flex items-center gap-1 mt-2 text-sm text-green-400">
              <DollarSign className="h-3.5 w-3.5" />
              {job.salaryMin && job.salaryMax
                ? `$${Math.round(job.salaryMin / 1000)}K - $${Math.round(job.salaryMax / 1000)}K`
                : job.salaryMin
                  ? `From $${Math.round(job.salaryMin / 1000)}K`
                  : `Up to $${Math.round(job.salaryMax! / 1000)}K`}
            </div>
          )}
          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatDistanceToNowStrict(new Date(job.createdAt), {
                addSuffix: true,
              })}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {job._count?.applications ?? 0} applicants
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function SearchTournamentCard({
  tournament,
}: {
  tournament: TournamentWithOrganizer;
}) {
  return (
    <Link key={tournament.id} href={`/tournaments/${tournament.id}`}>
      <Card className="bg-card border-border hover:border-muted-foreground/30 transition-colors cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-lg bg-gradient-to-br ${getGradient(tournament.id)} flex items-center justify-center shrink-0`}
            >
              <Trophy className="h-6 w-6 text-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground hover:text-primary">
                {tournament.title}
              </h3>
              <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                {tournament.sport && (
                  <Badge variant="secondary" size="sm">
                    {tournament.sport}
                  </Badge>
                )}
                {tournament.location && (
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    {tournament.location}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {format(new Date(tournament.startTime), "MMM d, yyyy")}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {tournament._count?.registrations ?? 0} registered
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
