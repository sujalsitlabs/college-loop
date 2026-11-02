import Link from "next/link";
import { MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ListingStatusBadge } from "@/components/status-badge";
import { formatINR } from "@/lib/utils";
import type { ListingWithRelations } from "@/lib/types";

export function ListingCard({
  listing,
  showStatus = false,
}: {
  listing: ListingWithRelations;
  showStatus?: boolean;
}) {
  const image = listing.images?.[0];

  return (
    <Link href={`/listings/${listing.id}`}>
      <Card className="overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
        <div className="relative aspect-[4/3] bg-secondary">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt={listing.title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              {listing.category?.name ?? "Listing"}
            </div>
          )}
          {showStatus ? (
            <div className="absolute left-2 top-2">
              <ListingStatusBadge status={listing.status} />
            </div>
          ) : null}
        </div>
        <div className="space-y-1 p-4">
          <p className="line-clamp-1 font-medium">{listing.title}</p>
          <p className="text-lg font-semibold text-primary">{formatINR(listing.price)}</p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {listing.seller?.full_name ?? "SIT student"}
            {listing.seller?.branch ? ` · ${listing.seller.branch}` : ""}
          </p>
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
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} showStatus={showStatus} />
      ))}
    </div>
  );
}
