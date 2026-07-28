"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface ScrollAreaProps {
  children: React.ReactNode;
  className?: string;
  maxHeight?: number | string;
}

export function ScrollArea({ children, className, maxHeight }: ScrollAreaProps) {
  return (
    <div
      className={cn(
        "overflow-y-auto",
        "[&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-muted-foreground",
        className
      )}
      style={{ maxHeight }}
    >
      {children}
    </div>
  );
}
