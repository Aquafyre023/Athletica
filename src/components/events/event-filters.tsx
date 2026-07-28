"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { SPORTS } from "@/lib/constants";

const EVENT_TYPES = [
  { value: "GAME", label: "Game" },
  { value: "TRAINING", label: "Training" },
  { value: "CONFERENCE", label: "Conference" },
  { value: "NETWORKING", label: "Networking" },
  { value: "TOURNAMENT", label: "Tournament" },
  { value: "CAMP", label: "Camp" },
];

interface EventFiltersProps {
  initialType?: string;
  initialSport?: string;
}

export function EventFilters({ initialType, initialSport }: EventFiltersProps) {
  const router = useRouter();
  const [type, setType] = React.useState(initialType ?? "");
  const [sport, setSport] = React.useState(initialSport ?? "");

  const updateFilters = (newType: string, newSport: string) => {
    const params = new URLSearchParams();
    if (newType) params.set("type", newType);
    if (newSport) params.set("sport", newSport);
    router.push(`/events?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={type}
        onChange={(e) => {
          setType(e.target.value);
          updateFilters(e.target.value, sport);
        }}
        className="h-9 rounded-md border border-border bg-card px-3 py-1.5 text-sm text-foreground focus:ring-2 focus:ring-primary focus:border-transparent appearance-none cursor-pointer"
      >
        <option value="">All Types</option>
        {EVENT_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>
      <select
        value={sport}
        onChange={(e) => {
          setSport(e.target.value);
          updateFilters(type, e.target.value);
        }}
        className="h-9 rounded-md border border-border bg-card px-3 py-1.5 text-sm text-foreground focus:ring-2 focus:ring-primary focus:border-transparent appearance-none cursor-pointer"
      >
        <option value="">All Sports</option>
        {SPORTS.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
    </div>
  );
}
