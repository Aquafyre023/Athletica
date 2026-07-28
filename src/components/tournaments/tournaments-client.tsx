"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Trophy,
  MapPin,
  Calendar,
  Users,
  Plus,
  Filter,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SPORTS } from "@/lib/constants";
import { format } from "date-fns";

interface Tournament {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  startTime: Date;
  endTime: Date | null;
  sport: string | null;
  maxParticipants: number | null;
  prizePool: string | null;
  registrationUrl: string | null;
  coverImageUrl: string | null;
  organizer: {
    id: string;
    name: string | null;
    avatarUrl: string | null;
    role: string;
  };
  _count: {
    registrations: number;
  };
}

interface TournamentsClientProps {
  tournaments: Tournament[];
  currentUserId: string;
  currentUserRole: string;
  initialQuery: string;
  initialSport: string;
  initialFromDate: string;
  initialToDate: string;
}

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

export function TournamentsClient({
  tournaments,
  currentUserId,
  currentUserRole,
  initialQuery,
  initialSport,
  initialFromDate,
  initialToDate,
}: TournamentsClientProps) {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [selectedSport, setSelectedSport] = useState(initialSport);
  const [fromDate, setFromDate] = useState(initialFromDate);
  const [toDate, setToDate] = useState(initialToDate);
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchInput.trim()) params.set("q", searchInput.trim());
    if (selectedSport) params.set("sport", selectedSport);
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);
    router.push(`/tournaments?${params.toString()}`);
  };

  const clearFilters = () => {
    setSelectedSport("");
    setFromDate("");
    setToDate("");
    setSearchInput("");
    router.push("/tournaments");
  };

  const hasFilters = selectedSport || fromDate || toDate;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Tournaments</h1>
          <p className="text-sm text-gray-400 mt-1">
            Discover and join sports tournaments
          </p>
        </div>
        {currentUserRole === "TOURNAMENT_ORGANIZER" && (
          <Link href="/tournaments/create">
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
              <Plus className="h-4 w-4 mr-2" />
              Create Tournament
            </Button>
          </Link>
        )}
      </div>

      <form onSubmit={handleSearch} className="space-y-3">
        <div className="flex gap-3">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Search tournaments..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              inputClassName="h-11 bg-gray-900 border-gray-800 text-white placeholder:text-gray-500"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="border-gray-800 text-gray-300 hover:bg-gray-800"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
            {hasFilters && (
              <span className="ml-2 h-2 w-2 rounded-full bg-blue-500" />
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
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Sport
                </label>
                <select
                  value={selectedSport}
                  onChange={(e) => setSelectedSport(e.target.value)}
                  className="w-full h-10 rounded-md border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  From Date
                </label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full h-10 rounded-md border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  To Date
                </label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full h-10 rounded-md border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                <X className="h-3 w-3" />
                Clear all filters
              </button>
            )}
          </div>
        )}
      </form>

      {tournaments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="h-20 w-20 rounded-full bg-gray-900 border border-gray-800 flex items-center justify-center mb-4">
            <Trophy className="h-10 w-10 text-gray-600" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-1">
            No tournaments found
          </h3>
          <p className="text-sm text-gray-400">
            {hasFilters
              ? "Try adjusting your filters or search terms."
              : "Be the first to create a tournament!"}
          </p>
          {currentUserRole === "TOURNAMENT_ORGANIZER" && (
            <Link href="/tournaments/create" className="mt-4">
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Create Tournament
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tournaments.map((tournament) => (
            <Card
              key={tournament.id}
              className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-all cursor-pointer group overflow-hidden"
              onClick={() => router.push(`/tournaments/${tournament.id}`)}
            >
              <div
                className={`h-32 bg-gradient-to-br ${getGradient(tournament.id)} relative`}
              >
                {tournament.coverImageUrl && (
                  <img
                    src={tournament.coverImageUrl}
                    alt={tournament.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  {tournament.sport && (
                    <Badge
                      variant="secondary"
                      className="bg-black/40 text-white border-white/20 backdrop-blur-sm"
                    >
                      {tournament.sport}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="p-4 space-y-3">
                <h3 className="font-semibold text-white group-hover:text-blue-400 transition-colors line-clamp-1">
                  {tournament.title}
                </h3>

                <div className="space-y-2 text-sm">
                  {tournament.location && (
                    <div className="flex items-center gap-2 text-gray-400">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{tournament.location}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-gray-400">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {format(new Date(tournament.startTime), "MMM d, yyyy")}
                      {tournament.endTime &&
                        ` - ${format(new Date(tournament.endTime), "MMM d, yyyy")}`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-800">
                  <div className="flex items-center gap-3 text-sm">
                    {tournament.prizePool && (
                      <span className="text-yellow-400 font-medium">
                        {tournament.prizePool}
                      </span>
                    )}
                    <div className="flex items-center gap-1 text-gray-400">
                      <Users className="h-3.5 w-3.5" />
                      <span>
                        {tournament._count.registrations}
                        {tournament.maxParticipants
                          ? `/${tournament.maxParticipants}`
                          : ""}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">
                    by {tournament.organizer.name ?? "Unknown"}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
