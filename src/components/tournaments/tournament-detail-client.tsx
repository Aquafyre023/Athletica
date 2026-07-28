"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Users,
  Trophy,
  Share2,
  ExternalLink,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { format } from "date-fns";

interface TournamentDetail {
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
  createdAt: Date;
  organizer: {
    id: string;
    name: string | null;
    avatarUrl: string | null;
    role: string;
    sport: string | null;
  };
  registrations: {
    id: string;
    registeredAt: Date;
    athlete: {
      id: string;
      name: string | null;
      avatarUrl: string | null;
      role: string;
      sport: string | null;
    };
  }[];
}

interface TournamentDetailClientProps {
  tournament: TournamentDetail;
  currentUserId: string;
  isRegistered: boolean;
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

export function TournamentDetailClient({
  tournament,
  currentUserId,
  isRegistered,
}: TournamentDetailClientProps) {
  const router = useRouter();
  const [shareTooltip, setShareTooltip] = useState(false);

  const handleShare = async () => {
    const url = `${window.location.origin}/tournaments/${tournament.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareTooltip(true);
      setTimeout(() => setShareTooltip(false), 2000);
    } catch {
      // Fallback: do nothing
    }
  };

  const spotsLeft =
    tournament.maxParticipants != null
      ? tournament.maxParticipants - tournament.registrations.length
      : null;

  return (
    <div className="space-y-6">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Tournaments
      </button>

      <div
        className={`relative h-48 sm:h-64 rounded-xl bg-gradient-to-br ${getGradient(tournament.id)} overflow-hidden`}
      >
        {tournament.coverImageUrl && (
          <img
            src={tournament.coverImageUrl}
            alt={tournament.title}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-4 left-6 right-6">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {tournament.sport && (
              <Badge
                variant="secondary"
                className="bg-black/40 text-white border-white/20 backdrop-blur-sm"
              >
                {tournament.sport}
              </Badge>
            )}
            {tournament.prizePool && (
              <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30">
                <Trophy className="h-3 w-3 mr-1" />
                {tournament.prizePool}
              </Badge>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {tournament.title}
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {tournament.description && (
            <Card className="bg-gray-900 border-gray-800 p-6">
              <h2 className="text-lg font-semibold text-white mb-3">
                About
              </h2>
              <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                {tournament.description}
              </p>
            </Card>
          )}

          <Card className="bg-gray-900 border-gray-800 p-6">
            <h2 className="text-lg font-semibold text-white mb-4">
              Participants ({tournament.registrations.length}
              {tournament.maxParticipants
                ? `/${tournament.maxParticipants}`
                : ""}
              )
            </h2>
            {tournament.registrations.length === 0 ? (
              <p className="text-sm text-gray-400">
                No participants registered yet. Be the first!
              </p>
            ) : (
              <div className="space-y-3">
                {tournament.registrations.map((reg) => (
                  <Link
                    key={reg.id}
                    href={`/profile/${reg.athlete.id}`}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    <Avatar
                      src={reg.athlete.avatarUrl ?? undefined}
                      alt={reg.athlete.name ?? "User"}
                      size="md"
                      fallback={reg.athlete.name ?? "U"}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {reg.athlete.name ?? "Unnamed User"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {reg.athlete.sport ?? reg.athlete.role}
                      </p>
                    </div>
                    <span className="text-xs text-gray-500">
                      {format(new Date(reg.registeredAt), "MMM d")}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="bg-gray-900 border-gray-800 p-6 space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
                <div>
                  <p className="text-white">
                    {format(new Date(tournament.startTime), "MMM d, yyyy")}
                  </p>
                  {tournament.endTime && (
                    <p className="text-gray-400 text-xs">
                      to{" "}
                      {format(new Date(tournament.endTime), "MMM d, yyyy")}
                    </p>
                  )}
                </div>
              </div>

              {tournament.location && (
                <div className="flex items-center gap-3 text-sm">
                  <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
                  <span className="text-white">{tournament.location}</span>
                </div>
              )}

              <div className="flex items-center gap-3 text-sm">
                <Users className="h-4 w-4 text-gray-400 shrink-0" />
                <span className="text-white">
                  {tournament.registrations.length} registered
                  {spotsLeft != null && (
                    <span className="text-gray-400">
                      {" "}
                      ({spotsLeft} spots left)
                    </span>
                  )}
                </span>
              </div>
            </div>

            <div className="pt-2 space-y-3">
              {isRegistered ? (
                <div className="flex items-center justify-center gap-2 w-full h-10 rounded-md bg-green-500/10 text-green-400 text-sm font-medium">
                  <Check className="h-4 w-4" />
                  Registered
                </div>
              ) : tournament.registrationUrl ? (
                <a
                  href={tournament.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
                    Register Now
                    <ExternalLink className="h-4 w-4 ml-2" />
                  </Button>
                </a>
              ) : (
                <Button disabled className="w-full">
                  Registration Closed
                </Button>
              )}

              <Button
                variant="outline"
                onClick={handleShare}
                className="w-full border-gray-700 text-gray-300 hover:bg-gray-800"
              >
                <Share2 className="h-4 w-4 mr-2" />
                {shareTooltip ? "Link Copied!" : "Share Tournament"}
              </Button>
            </div>
          </Card>

          <Card className="bg-gray-900 border-gray-800 p-6">
            <h3 className="text-sm font-semibold text-white mb-3">
              Organized by
            </h3>
            <Link
              href={`/profile/${tournament.organizer.id}`}
              className="flex items-center gap-3 hover:bg-gray-800 -mx-2 px-2 py-1.5 rounded-lg transition-colors"
            >
              <Avatar
                src={tournament.organizer.avatarUrl ?? undefined}
                alt={tournament.organizer.name ?? "User"}
                size="md"
                fallback={tournament.organizer.name ?? "U"}
              />
              <div>
                <p className="text-sm font-medium text-white">
                  {tournament.organizer.name ?? "Unknown"}
                </p>
                <p className="text-xs text-gray-400">
                  {tournament.organizer.sport ?? tournament.organizer.role}
                </p>
              </div>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
