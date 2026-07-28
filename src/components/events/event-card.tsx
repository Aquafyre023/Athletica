import Link from "next/link";
import { Calendar, MapPin, Users } from "lucide-react";
import { format } from "date-fns";
import type { Event, EventAttendee } from "@/generated/prisma";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const TYPE_COLORS: Record<string, string> = {
  GAME: "bg-red-500/10 text-red-400 border border-red-500/20",
  TRAINING: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
  CONFERENCE: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
  NETWORKING: "bg-green-500/10 text-green-400 border border-green-500/20",
  TOURNAMENT: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20",
  CAMP: "bg-orange-500/10 text-orange-400 border border-orange-500/20",
};

const TYPE_LABELS: Record<string, string> = {
  GAME: "Game",
  TRAINING: "Training",
  CONFERENCE: "Conference",
  NETWORKING: "Networking",
  TOURNAMENT: "Tournament",
  CAMP: "Camp",
};

const GRADIENTS = [
  "from-blue-600 to-blue-400",
  "from-green-600 to-green-400",
  "from-purple-600 to-purple-400",
  "from-red-600 to-red-400",
  "from-orange-600 to-orange-400",
  "from-pink-600 to-pink-400",
  "from-indigo-600 to-indigo-400",
];

function getGradient(title: string) {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}

type EventWithAttendees = Event & {
  creator: { id: string; name: string | null; avatarUrl: string | null };
  attendees: EventAttendee[];
  _count?: { attendees: number };
};

interface EventCardProps {
  event: EventWithAttendees;
  currentUserId?: string;
}

export function EventCard({ event, currentUserId }: EventCardProps) {
  const startDate = new Date(event.startTime);
  const formattedDate = format(startDate, "MMM d, yyyy");
  const formattedTime = format(startDate, "h:mm a");

  const goingCount = event.attendees.filter((a) => a.status === "GOING").length;
  const maybeCount = event.attendees.filter((a) => a.status === "MAYBE").length;
  const attendeeCount = event._count?.attendees ?? goingCount;

  const myAttendance = currentUserId
    ? event.attendees.find((a) => a.userId === currentUserId)
    : null;

  return (
    <Card className="bg-card border-border hover:border-muted-foreground/30 transition-all duration-200 overflow-hidden hover:shadow-lg hover:shadow-black/20">
      {event.coverImageUrl ? (
        <div className="relative h-36 overflow-hidden">
          <img
            src={event.coverImageUrl}
            alt={event.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent" />
        </div>
      ) : (
        <div
          className={`h-36 bg-gradient-to-r ${getGradient(event.title)} relative`}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <Calendar className="h-12 w-12 text-white/30" />
          </div>
        </div>
      )}

      <CardContent className="p-4">
        <div className="flex flex-wrap gap-2 mb-2">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${TYPE_COLORS[event.type] ?? "bg-secondary text-muted-foreground"}`}
          >
            {TYPE_LABELS[event.type] ?? event.type}
          </span>
          {event.sport && (
            <span className="inline-flex items-center rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2.5 py-0.5 text-xs font-medium">
              {event.sport}
            </span>
          )}
        </div>

        <Link href={`/events/${event.id}`} className="block group">
          <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
            {event.title}
          </h3>
        </Link>

        <div className="mt-2 space-y-1.5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span>{formattedDate} at {formattedTime}</span>
          </div>
          {event.location && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">{event.location}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span>
              {attendeeCount} attendee{attendeeCount === 1 ? "" : "s"}
              {maybeCount > 0 && ` · ${maybeCount} maybe`}
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="px-4 py-3 flex items-center gap-2">
        {myAttendance ? (
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
              myAttendance.status === "GOING"
                ? "bg-green-500/10 text-green-400 border border-green-500/20"
                : myAttendance.status === "MAYBE"
                  ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                  : "bg-secondary text-muted-foreground border border-border"
            }`}
          >
            {myAttendance.status === "GOING"
              ? "Going"
              : myAttendance.status === "MAYBE"
                ? "Maybe"
                : "Invited"}
          </span>
        ) : (
          <Button
            size="sm"
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
          >
            RSVP
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
