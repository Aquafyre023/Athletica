"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { JOB_TYPES, JOB_CATEGORIES, SPORTS } from "@/lib/constants";

export function JobFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const query = searchParams.get("query") ?? "";
  const type = searchParams.get("type") ?? "";
  const category = searchParams.get("category") ?? "";
  const sport = searchParams.get("sport") ?? "";

  const hasActiveFilter = query || type || category || sport;

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }
      params.delete("page");
      return params.toString();
    },
    [searchParams]
  );

  const updateFilter = (name: string, value: string) => {
    startTransition(() => {
      router.push(`/jobs?${createQueryString(name, value)}`);
    });
  };

  const clearFilters = () => {
    startTransition(() => {
      router.push("/jobs");
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input
            icon={Search}
            placeholder="Search jobs, companies..."
            value={query}
            onChange={(e) => updateFilter("query", e.target.value)}
          />
        </div>

        <select
          value={type}
          onChange={(e) => updateFilter("type", e.target.value)}
          className="h-10 rounded-md border border-border bg-card px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-transparent appearance-none cursor-pointer min-w-[150px]"
        >
          <option value="">All Types</option>
          {JOB_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>

        <select
          value={category}
          onChange={(e) => updateFilter("category", e.target.value)}
          className="h-10 rounded-md border border-border bg-card px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-transparent appearance-none cursor-pointer min-w-[150px]"
        >
          <option value="">All Categories</option>
          {JOB_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>

        <select
          value={sport}
          onChange={(e) => updateFilter("sport", e.target.value)}
          className="h-10 rounded-md border border-border bg-card px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-transparent appearance-none cursor-pointer min-w-[150px]"
        >
          <option value="">All Sports</option>
          {SPORTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilter && (
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Active filters:</span>
          {query && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
              Search: {query}
              <button
                onClick={() => updateFilter("query", "")}
                className="ml-0.5 hover:text-primary/80"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {type && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
              Type: {JOB_TYPES.find((t) => t.value === type)?.label}
              <button
                onClick={() => updateFilter("type", "")}
                className="ml-0.5 hover:text-primary/80"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {category && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
              Category: {JOB_CATEGORIES.find((c) => c.value === category)?.label}
              <button
                onClick={() => updateFilter("category", "")}
                className="ml-0.5 hover:text-primary/80"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {sport && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
              Sport: {sport}
              <button
                onClick={() => updateFilter("sport", "")}
                className="ml-0.5 hover:text-primary/80"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear all
          </Button>
        </div>
      )}
    </div>
  );
}
