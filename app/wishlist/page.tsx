import { EmptyState } from "@/components/empty-state";
import { ListingGrid } from "@/components/listing-card";
import { requireProfile } from "@/lib/auth";
import { getWishlistListings } from "@/lib/queries";

export default async function WishlistPage() {
  const profile = await requireProfile();
  const listings = await getWishlistListings(profile.id);
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Wishlist</h1>
      {listings.length ? (
        <ListingGrid listings={listings} />
      ) : (
        <EmptyState
          title="Nothing saved yet"
          description="Tap Wishlist on a listing to keep it here."
          actionHref="/browse"
          actionLabel="Browse items"
        />
      )}
    </div>
  );
}
