import Link from "next/link";
import { BadgeCheck, MapPin, Tag } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ListingStatusBadge } from "@/components/status-badge";
import { formatINR } from "@/lib/utils";
import { CONDITIONS } from "@/lib/constants";
import type { ListingWithRelations } from "@/lib/types";

const conditionStyles: Record<string, { label: string; className: string }> = {
  like_new: { label: "Like New", className: "bg-emerald-500/90 text-white backdrop-blur-sm" },
  good: { label: "Good", className: "bg-blue-600/90 text-white backdrop-blur-sm" },
  fair: { label: "Fair", className: "bg-amber-500/90 text-white backdrop-blur-sm" },
  needs_repair: { label: "Repair Needed", className: "bg-rose-500/90 text-white backdrop-blur-sm" },
};

export function ListingCard({
  listing,
  showStatus = false,
}: {
  listing: ListingWithRelations;
  showStatus?: boolean;
}) {
  const image = listing.images?.[0];
  const conditionInfo = conditionStyles[listing.condition] || {
    label: listing.condition,
    className: "bg-slate-700/80 text-white",
  };

  return (
    <Link href={`/listings/${listing.id}`} className="group block focus:outline-none">
      <Card className="overflow-hidden rounded-2xl border border-border/70 bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5">
        {/* Photo Container */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted/40">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={listing.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-1.5 text-xs text-muted-foreground bg-muted/60">
              <Tag className="h-6 w-6 text-muted-foreground/40" />
              <span>{listing.category?.name ?? "Campus Item"}</span>
            </div>
          )}

          {/* Top Badges */}
          <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between pointer-events-none">
            {/* Status or Category Badge */}
            {showStatus ? (
              <ListingStatusBadge status={listing.status} />
            ) : listing.category ? (
              <span className="rounded-md bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-md shadow-sm">
                {listing.category.name}
              </span>
            ) : <span />}

            {/* Condition Badge */}
            <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold shadow-sm ${conditionInfo.className}`}>
              {conditionInfo.label}
            </span>
          </div>

          {/* Sold Overlay if sold */}
          {listing.status === "sold" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-[2px]">
              <span className="rounded-lg bg-red-600 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-white shadow-lg">
                Sold Out
              </span>
            </div>
          )}
        </div>

        {/* Content Details */}
        <div className="space-y-2 p-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-lg font-bold text-primary tracking-tight">
              {formatINR(listing.price)}
            </p>
            {listing.seller?.branch && (
              <span className="inline-flex items-center gap-0.5 rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                <BadgeCheck className="h-3 w-3 text-blue-500" />
                {listing.seller.branch}
              </span>
            )}
          </div>

          <h3 className="line-clamp-1 font-semibold text-foreground group-hover:text-primary transition-colors text-sm sm:text-base">
            {listing.title}
          </h3>

          <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-border/50">
            <span className="flex items-center gap-1 truncate max-w-[70%]">
              <MapPin className="h-3 w-3 text-muted-foreground shrink-0" />
              <span className="truncate">{listing.seller?.full_name ?? "SIT Student"}</span>
            </span>
            <span className="text-[11px] font-medium text-muted-foreground/80 shrink-0">
              Hostel Pickup
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}

export function ListingGrid({
  listings,
  showStatus,
}: {
  listings: ListingWithRelations[];
  showStatus?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} showStatus={showStatus} />
      ))}
    </div>
  );
}
