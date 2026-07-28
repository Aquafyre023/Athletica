"use client";

import * as React from "react";
import Image from "next/image";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";

interface AvatarProps {
  src?: string;
  alt?: string;
  size?: "sm" | "md" | "lg" | "xl";
  fallback?: string;
  className?: string;
  online?: boolean;
}

const sizeMap = {
  sm: { container: "h-8 w-8", text: "text-xs" },
  md: { container: "h-10 w-10", text: "text-sm" },
  lg: { container: "h-16 w-16", text: "text-lg" },
  xl: { container: "h-24 w-24", text: "text-2xl" },
};

export function Avatar({
  src,
  alt = "",
  size = "md",
  fallback,
  className,
  online,
}: AvatarProps) {
  const sizeConfig = sizeMap[size];
  const [hasError, setHasError] = React.useState(false);

  const showFallback = !src || hasError;
  const initials = fallback ? getInitials(fallback) : "?";
  const colorClass = fallback ? getAvatarColor(fallback) : "bg-muted";

  return (
    <div className={cn("relative inline-flex shrink-0", className)}>
      <div
        className={cn(
          "rounded-full overflow-hidden relative",
          sizeConfig.container
        )}
      >
        {showFallback ? (
          <div
            className={cn(
              "flex h-full w-full items-center justify-center text-white font-medium",
              colorClass,
              sizeConfig.text
            )}
          >
            {initials}
          </div>
        ) : (
          <Image
            src={src}
            alt={alt}
            fill
            unoptimized
            className="object-cover"
            onError={() => setHasError(true)}
          />
        )}
      </div>
      {online !== undefined && (
        <span
          className={cn(
            "absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card",
            online ? "bg-green-500" : "bg-muted-foreground"
          )}
        />
      )}
    </div>
  );
}
