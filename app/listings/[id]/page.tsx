import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListingStatusBadge } from "@/components/status-badge";
import { WishlistButton } from "@/components/wishlist-button";
import { getProfile } from "@/lib/auth";
import { getListingById, getWishlistIds } from "@/lib/queries";
import { CONDITIONS } from "@/lib/constants";
import { formatINR } from "@/lib/utils";

export default async function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = await getListingById(id);
  if (!listing) notFound();

  const profile = await getProfile();
  const wishlisted = profile ? (await getWishlistIds(profile.id)).includes(listing.id) : false;
  const condition = CONDITIONS.find((c) => c.value === listing.condition)?.label ?? listing.condition;
  const images = listing.images?.length ? listing.images : [""];

  return (
    <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          {images.slice(0, 5).map((src, index) => (
            <div key={`${src}-${index}`} className={`overflow-hidden rounded-xl bg-secondary ${index === 0 ? "sm:col-span-2" : ""}`}>
              {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt={`${listing.title} ${index + 1}`} className="aspect-video w-full object-cover" />
              ) : (
                <div className="flex aspect-video items-center justify-center text-muted-foreground">No photo yet</div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <ListingStatusBadge status={listing.status} />
        <h1 className="text-3xl font-semibold">{listing.title}</h1>
        <p className="text-3xl font-semibold text-primary">{formatINR(listing.price)}</p>
        <p className="text-sm text-muted-foreground">
          {listing.category?.name} · {condition}
          {listing.seller ? ` · ${listing.seller.full_name}` : ""}
          {listing.seller?.branch ? ` (${listing.seller.branch})` : ""}
        </p>
        <p className="whitespace-pre-wrap text-sm leading-6">{listing.description}</p>
        <p className="text-xs text-muted-foreground">
          Seller contact and UPI ID are shown only on Buy Now or Contact Seller.
        </p>

        <div className="flex flex-wrap gap-2">
          {profile && listing.status === "available" && listing.seller_id !== profile.id ? (
            <>
              <Button asChild>
                <Link href={`/listings/${listing.id}/buy`}>Buy Now</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={`/listings/${listing.id}/contact`}>
                  <Phone /> Contact seller
                </Link>
              </Button>
              <WishlistButton listingId={listing.id} active={wishlisted} />
            </>
          ) : profile ? (
            <WishlistButton listingId={listing.id} active={wishlisted} />
          ) : (
            <Button asChild>
              <Link href={`/login?next=/listings/${listing.id}`}>Sign in to buy</Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
