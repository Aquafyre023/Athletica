"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Calendar } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { EventCard } from "@/components/events/event-card";
import { EventFilters } from "@/components/events/event-filters";
import type { Event, EventAttendee } from "@/generated/prisma";

const PAGE_SIZE = 12;

type EventWithAttendees = Event & {
  creator: { id: string; name: string | null; avatarUrl: string | null };
  attendees: EventAttendee[];
  _count: { attendees: number };
};

function EventsSkeleton() {
  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-8 w-48 rounded bg-gray-800" />
          <div className="h-4 w-32 rounded bg-gray-800" />
        </div>
        <div className="h-10 w-36 rounded-lg bg-gray-800" />
      </div>
      <div className="h-9 w-64 rounded-md bg-gray-800" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-64 rounded-xl bg-gray-900 border border-gray-800" />
        ))}
      </div>
    </div>
  );
}

function EventsPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const type = searchParams.get("type") ?? "";
  const sport = searchParams.get("sport") ?? "";
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));

  const [events, setEvents] = React.useState<EventWithAttendees[]>([]);
  const [total, setTotal] = React.useState(0);
  const [currentUserId, setCurrentUserId] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let alive = true;

    async function load() {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/sign-in");
        return;
      }

      const skip = (page - 1) * PAGE_SIZE;

      let eventsQuery = supabase
        .from("events")
        .select<
          "id, title, description, location, startTime, endTime, sport, type, maxAttendees, coverImageUrl, createdAt, creator:creatorId(id, name, avatarUrl), attendees:event_attendees(id, eventId, userId, status)",
          EventWithAttendees
        >(
          "id, title, description, location, startTime, endTime, sport, type, maxAttendees, coverImageUrl, createdAt, creator:creatorId(id, name, avatarUrl), attendees:event_attendees(id, eventId, userId, status)"
        )
        .order("startTime", { ascending: true })
        .range(skip, skip + PAGE_SIZE - 1);

      let countQuery = supabase
        .from("events")
        .select("id", { count: "exact", head: true });

      if (type) {
        eventsQuery = eventsQuery.eq("type", type);
        countQuery = countQuery.eq("type", type);
      }

      if (sport) {
        eventsQuery = eventsQuery.eq("sport", sport);
        countQuery = countQuery.eq("sport", sport);
      }

      const [{ data: eventsData }, { count }] = await Promise.all([
        eventsQuery,
        countQuery,
      ]);

      if (!alive) return;

      const normalized = (eventsData ?? []).map((event) => ({
        ...event,
        attendees: event.attendees ?? [],
        _count: { attendees: event.attendees?.length ?? 0 },
      }));

      setEvents(normalized);
      setTotal(count ?? 0);
      setCurrentUserId(user.id);
      setLoading(false);
    }

    load();

    return () => {
      alive = false;
    };
  }, [supabase, router, type, sport, page]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 w-48 rounded bg-gray-800" />
            <div className="h-4 w-32 rounded bg-gray-800" />
          </div>
          <div className="h-10 w-36 rounded-lg bg-gray-800" />
        </div>
        <div className="h-9 w-64 rounded-md bg-gray-800" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 rounded-xl bg-gray-900 border border-gray-800" />
          ))}
        </div>
      </div>
    );
  }

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">Sports Events</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {total} event{total === 1 ? "" : "s"} upcoming
          </p>
        </div>
        <Link href="/events/new">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="h-4 w-4 mr-2" />
            Create Event
          </Button>
        </Link>
      </div>

      <EventFilters initialType={type} initialSport={sport} />

      {events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="h-16 w-16 rounded-full bg-gray-800 flex items-center justify-center mb-4">
            <Calendar className="h-8 w-8 text-gray-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-200">No events found</h3>
          <p className="text-sm text-gray-400 mt-1">
            {type || sport
              ? "Try adjusting your filters."
              : "Create an event to get started."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              currentUserId={currentUserId ?? undefined}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {page > 1 && (
            <Link
              href={`/events?${new URLSearchParams({
                ...(type ? { type } : {}),
                ...(sport ? { sport } : {}),
                page: String(page - 1),
              }).toString()}`}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800"
            >
              Previous
            </Link>
          )}
          <span className="text-sm text-gray-400">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link
              href={`/events?${new URLSearchParams({
                ...(type ? { type } : {}),
                ...(sport ? { sport } : {}),
                page: String(page + 1),
              }).toString()}`}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export default function EventsPage() {
  return (
    <React.Suspense fallback={<EventsSkeleton />}>
      <EventsPageInner />
    </React.Suspense>
  );
}
