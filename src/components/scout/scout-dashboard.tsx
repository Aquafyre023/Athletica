"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  MapPin,
  Bookmark,
  BookmarkCheck,
  MessageSquare,
  Eye,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Users,
  Shield,
  SlidersHorizontal,
  Crosshair,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { SPORTS, POSITIONS } from "@/lib/constants";
import { toggleSaveAthlete } from "@/actions/scout";

interface AthleteProfile {
  headline: string | null;
  skills: string[];
  availability: "OPEN_TO_WORK" | "OPEN_TO_CONNECT" | "NOT_AVAILABLE";
  stats: any;
}

interface Athlete {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  sport: string | null;
  position: string | null;
  team: string | null;
  location: string | null;
  profile: AthleteProfile | null;
}

interface ScoutDashboardProps {
  athletes: Athlete[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  savedAthleteIds: string[];
  currentUserId: string;
  initialQuery: string;
  initialSport: string;
  initialPosition: string;
}

const AVAILABILITY_CONFIG: Record<
  AthleteProfile["availability"],
  { label: string; variant: BadgeProps["variant"] }
> = {
  OPEN_TO_WORK: { label: "Open to Work", variant: "success" },
  OPEN_TO_CONNECT: { label: "Open to Connect", variant: "info" },
  NOT_AVAILABLE: { label: "Not Available", variant: "secondary" },
};

export function ScoutDashboard({
  athletes,
  totalCount,
  totalPages,
  currentPage,
  savedAthleteIds,
  initialQuery,
  initialSport,
  initialPosition,
}: ScoutDashboardProps) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const [searchInput, setSearchInput] = React.useState(initialQuery);
  const [savedIds, setSavedIds] = React.useState<Set<string>>(
    () => new Set(savedAthleteIds)
  );
  const [savingId, setSavingId] = React.useState<string | null>(null);

  const availablePositions = initialSport
    ? (POSITIONS[initialSport] ?? [])
    : [];

  const updateParams = React.useCallback(
    (overrides: Record<string, string>) => {
      const params = new URLSearchParams();
      const merged: Record<string, string> = {
        q: initialQuery,
        sport: initialSport,
        position: initialPosition,
        ...overrides,
      };

      if (merged.q) params.set("q", merged.q);
      if (merged.sport) params.set("sport", merged.sport);
      if (merged.position) params.set("position", merged.position);
      if (merged.page && merged.page !== "1") params.set("page", merged.page);

      router.push(`/scout?${params.toString()}`);
    },
    [router, initialQuery, initialSport, initialPosition]
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ q: searchInput, page: "1" });
  };

  const handleSportChange = (value: string) => {
    updateParams({ sport: value, position: "", page: "1" });
  };

  const handlePositionChange = (value: string) => {
    updateParams({ position: value, page: "1" });
  };

  const handleClearFilters = () => {
    setSearchInput("");
    router.push("/scout");
  };

  const handleToggleSave = (athleteId: string) => {
    setSavingId(athleteId);
    startTransition(async () => {
      const result = await toggleSaveAthlete(athleteId);
      if (!result.error) {
        setSavedIds((prev) => {
          const next = new Set(prev);
          if (next.has(athleteId)) {
            next.delete(athleteId);
          } else {
            next.add(athleteId);
          }
          return next;
        });
      }
      setSavingId(null);
    });
  };

  const hasActiveFilters =
    !!initialQuery || !!initialSport || !!initialPosition;

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="h-10 w-10 rounded-xl gradient-bg flex items-center justify-center glow-sm shrink-0">
            <Crosshair className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Scout Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">
              Discover and connect with talented athletes
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4 mb-8">
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Search athletes by name, sport, team..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              inputClassName="h-12 text-base"
            />
          </div>
          <Button type="submit" size="lg">
            Search
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={initialSport}
            onChange={(e) => handleSportChange(e.target.value)}
            className="h-10 rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:border-transparent appearance-none cursor-pointer"
          >
            <option value="">All Sports</option>
            {SPORTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={initialPosition}
            onChange={(e) => handlePositionChange(e.target.value)}
            disabled={!initialSport}
            className="h-10 rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:border-transparent appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">
              {initialSport ? "All Positions" : "Select a sport first"}
            </option>
            {availablePositions.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <div className="hidden sm:flex items-center gap-2 ml-1">
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-md border border-border/50 bg-secondary/30 opacity-50 cursor-not-allowed select-none">
              <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Advanced Filters
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 text-amber-400 px-2 py-0.5 text-xs font-semibold border border-amber-500/20">
              <Sparkles className="h-3 w-3" />
              PRO
            </span>
          </div>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearFilters}
              className="text-muted-foreground hover:text-foreground"
            >
              Clear all
            </Button>
          )}
        </div>

        <p className="text-xs text-muted-foreground/70">
          Upgrade to{" "}
          <span className="text-amber-400 font-medium">Scout Pro</span> for
          advanced filters like availability, age range, and performance metrics
        </p>
      </div>

      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted-foreground">
          {totalCount === 0 ? (
            "No athletes found"
          ) : (
            <>
              Showing{" "}
              <span className="font-medium text-foreground">
                {athletes.length}
              </span>{" "}
              of{" "}
              <span className="font-medium text-foreground">
                {totalCount.toLocaleString()}
              </span>{" "}
              athletes
            </>
          )}
        </p>
        {totalPages > 1 && (
          <p className="text-sm text-muted-foreground">
            Page{" "}
            <span className="font-medium text-foreground">{currentPage}</span>{" "}
            of {totalPages}
          </p>
        )}
      </div>

      {athletes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="h-20 w-20 rounded-full bg-secondary/80 border border-border flex items-center justify-center mb-5">
            <Users className="h-10 w-10 text-muted-foreground/50" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">
            No athletes found
          </h3>
          <p className="text-sm text-muted-foreground text-center max-w-sm mb-6">
            {hasActiveFilters
              ? "Try adjusting your search or filters to find the athletes you're looking for."
              : "Start by searching for athletes or applying filters to discover talent."}
          </p>
          {hasActiveFilters && (
            <Button variant="outline" onClick={handleClearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {athletes.map((athlete) => (
            <AthleteCard
              key={athlete.id}
              athlete={athlete}
              isSaved={savedIds.has(athlete.id)}
              isSaving={savingId === athlete.id}
              onToggleSave={() => handleToggleSave(athlete.id)}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-10">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => updateParams({ page: String(currentPage - 1) })}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Prev
          </Button>

          {(() => {
            const pages: number[] = [];
            if (totalPages <= 7) {
              for (let i = 1; i <= totalPages; i++) pages.push(i);
            } else if (currentPage <= 4) {
              for (let i = 1; i <= 5; i++) pages.push(i);
              pages.push(-1);
              pages.push(totalPages);
            } else if (currentPage >= totalPages - 3) {
              pages.push(1);
              pages.push(-1);
              for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
            } else {
              pages.push(1);
              pages.push(-1);
              for (let i = currentPage - 1; i <= currentPage + 1; i++)
                pages.push(i);
              pages.push(-1);
              pages.push(totalPages);
            }

            return pages.map((p, idx) =>
              p === -1 ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-1 text-muted-foreground text-sm"
                >
                  ...
                </span>
              ) : (
                <Button
                  key={p}
                  variant={p === currentPage ? "default" : "ghost"}
                  size="sm"
                  className="min-w-[36px] h-9"
                  onClick={() => updateParams({ page: String(p) })}
                >
                  {p}
                </Button>
              )
            );
          })()}

          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => updateParams({ page: String(currentPage + 1) })}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
}

function AthleteCard({
  athlete,
  isSaved,
  isSaving,
  onToggleSave,
}: {
  athlete: Athlete;
  isSaved: boolean;
  isSaving: boolean;
  onToggleSave: () => void;
}) {
  const availability = athlete.profile?.availability;
  const availabilityConfig = availability
    ? AVAILABILITY_CONFIG[availability]
    : null;

  return (
    <Card className="group transition-all duration-200 hover:border-accent/30 hover:glow-sm">
      <CardContent className="p-5">
        <div className="flex items-start gap-3.5">
          <Link href={`/profile/${athlete.id}`} className="shrink-0">
            <Avatar
              src={athlete.avatarUrl ?? undefined}
              alt={athlete.name ?? "Athlete"}
              size="lg"
              fallback={athlete.name ?? "A"}
            />
          </Link>
          <div className="flex-1 min-w-0">
            <Link
              href={`/profile/${athlete.id}`}
              className="text-sm font-semibold text-foreground hover:text-accent transition-colors truncate block"
            >
              {athlete.name ?? "Unnamed Athlete"}
            </Link>
            {athlete.profile?.headline && (
              <p className="text-xs text-muted-foreground mt-0.5 truncate">
                {athlete.profile.headline}
              </p>
            )}
            <div className="flex items-center gap-1.5 mt-1.5 text-xs text-muted-foreground">
              {athlete.sport && <span>{athlete.sport}</span>}
              {athlete.sport && athlete.position && (
                <span className="text-border-light">·</span>
              )}
              {athlete.position && <span>{athlete.position}</span>}
            </div>
          </div>
        </div>

        <div className="mt-3 space-y-1.5">
          {athlete.team && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Shield className="h-3 w-3 shrink-0" />
              <span className="truncate">{athlete.team}</span>
            </div>
          )}
          {athlete.location && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{athlete.location}</span>
            </div>
          )}
        </div>

        {athlete.profile?.skills && athlete.profile.skills.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {athlete.profile.skills.slice(0, 3).map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center rounded-full bg-accent/10 text-accent px-2 py-0.5 text-[11px] font-medium"
              >
                {skill}
              </span>
            ))}
            {athlete.profile.skills.length > 3 && (
              <span className="text-[11px] text-muted-foreground self-center ml-0.5">
                +{athlete.profile.skills.length - 3}
              </span>
            )}
          </div>
        )}

        {availabilityConfig && (
          <div className="mt-3">
            <Badge variant={availabilityConfig.variant} size="sm">
              {availabilityConfig.label}
            </Badge>
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-border flex items-center gap-2">
          <Button
            variant={isSaved ? "default" : "outline"}
            size="sm"
            className="flex-1"
            onClick={onToggleSave}
            disabled={isSaving}
          >
            {isSaved ? (
              <BookmarkCheck className="h-3.5 w-3.5 mr-1.5" />
            ) : (
              <Bookmark className="h-3.5 w-3.5 mr-1.5" />
            )}
            {isSaved ? "Saved" : "Save"}
          </Button>

          <Link href={`/messages?userId=${athlete.id}`}>
            <Button variant="outline" size="sm">
              <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
              Contact
            </Button>
          </Link>

          <Link href={`/profile/${athlete.id}`}>
            <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0">
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
