import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Brand Shimmer Banner */}
      <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-card/60 p-4 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 p-1">
            <Image
              src="/college-loop-icon.svg"
              alt="Loading"
              width={24}
              height={24}
              className="animate-spin"
              style={{ animationDuration: "3s" }}
            />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Loading SIT Campus Data...</p>
            <p className="text-xs text-muted-foreground">Connecting to verified student marketplace</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-blue-500 animate-ping" />
          <span className="text-xs font-medium text-muted-foreground">Fetching</span>
        </div>
      </div>

      {/* Grid of Skeleton Cards with realistic proportions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-border/70 bg-card p-0 shadow-sm"
          >
            {/* Image Placeholder */}
            <Skeleton className="aspect-[4/3] w-full rounded-none bg-muted/60" />

            {/* Content Details */}
            <div className="space-y-2.5 p-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-20 bg-muted/80 rounded" />
                <Skeleton className="h-4 w-12 bg-muted/60 rounded" />
              </div>
              <Skeleton className="h-4 w-full bg-muted/80 rounded" />
              <div className="pt-2 border-t border-border/40 flex items-center justify-between">
                <Skeleton className="h-3 w-28 bg-muted/60 rounded" />
                <Skeleton className="h-3 w-16 bg-muted/40 rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
