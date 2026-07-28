import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus, Calendar } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { EventCard } from "@/components/events/event-card";
import { EventFilters } from "@/components/events/event-filters";

interface EventsPageProps {
  searchParams: Promise<{
    type?: string;
    sport?: string;
    page?: string;
  }>;
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");

  const page = params.page ? parseInt(params.page, 10) : 1;
  const pageSize = 12;
  const skip = (page - 1) * pageSize;

  const where: Record<string, unknown> = {};
  if (params.type) where.type = params.type;
  if (params.sport) where.sport = params.sport;

  const [events, total] = await Promise.all([
    prisma.event.findMany({
      where,
      include: {
        creator: { select: { id: true, name: true, avatarUrl: true } },
        attendees: true,
        _count: { select: { attendees: true } },
      },
      orderBy: { startTime: "asc" },
      skip,
      take: pageSize,
    }),
    prisma.event.count({ where }),
  ]);

  const totalPages = Math.ceil(total / pageSize);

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

      <EventFilters initialType={params.type} initialSport={params.sport} />

      {events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="h-16 w-16 rounded-full bg-gray-800 flex items-center justify-center mb-4">
            <Calendar className="h-8 w-8 text-gray-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-200">No events found</h3>
          <p className="text-sm text-gray-400 mt-1">
            {params.type || params.sport
              ? "Try adjusting your filters."
              : "Create an event to get started."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((event: any) => (
            <EventCard
              key={event.id}
              event={event}
              currentUserId={user.id}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {page > 1 && (
            <Link
              href={`/events?${new URLSearchParams({
                ...(params.type ? { type: params.type } : {}),
                ...(params.sport ? { sport: params.sport } : {}),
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
                ...(params.type ? { type: params.type } : {}),
                ...(params.sport ? { sport: params.sport } : {}),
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
