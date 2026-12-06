import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { ListingStatusBadge } from "@/components/status-badge";
import { requireProfile } from "@/lib/auth";
import { getListings } from "@/lib/queries";
import { formatINR } from "@/lib/utils";
import { DeleteListingButton } from "@/components/delete-listing-button";

export default async function SellPage() {
  const profile = await requireProfile();
  const listings = await getListings({ sellerId: profile.id, status: undefined });

  const mine = listings.length
    ? listings
    : await (async () => {
        const { createClient } = await import("@/lib/supabase/server");
        const supabase = await createClient();
        const { data } = await supabase
          .from("listings")
          .select("*")
          .eq("seller_id", profile.id)
          .order("created_at", { ascending: false });
        return (data ?? []).map((row) => ({ ...row, category: null, seller: null }));
      })();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">My products</h1>
          <p className="text-sm text-muted-foreground">
            New and edited listings stay Pending until an admin approves them.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" className="gap-1.5">
            <Link href="/messages">
              <MessageCircle className="h-4 w-4" />
              <span>Buyer Chats</span>
            </Link>
          </Button>
          <Button asChild>
            <Link href="/sell/new">New listing</Link>
          </Button>
        </div>
      </div>

      {!profile.upi_id || !profile.hostel_block ? (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm dark:bg-amber-950/30">
          Complete phone, email, hostel block, and UPI ID in{" "}
          <Link href="/profile" className="underline">
            Profile
          </Link>{" "}
          before listing.
        </div>
      ) : null}

      {mine.length === 0 ? (
        <EmptyState
          title="You have not listed anything"
          description="Seniors often list textbooks after internals. Takes a couple of minutes."
          actionHref="/sell/new"
          actionLabel="Create listing"
        />
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left">
              <tr>
                <th className="p-3">Item</th>
                <th className="p-3">Price</th>
                <th className="p-3">Status</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {mine.map((listing) => (
                <tr key={listing.id} className="border-t">
                  <td className="p-3">
                    <Link href={`/listings/${listing.id}`} className="font-medium hover:underline">
                      {listing.title}
                    </Link>
                    {listing.status === "rejected" && listing.rejection_reason ? (
                      <p className="text-xs text-red-600">{listing.rejection_reason}</p>
                    ) : null}
                  </td>
                  <td className="p-3">{formatINR(listing.price)}</td>
                  <td className="p-3">
                    <ListingStatusBadge status={listing.status} />
                  </td>
                  <td className="p-3 text-right">
                    {listing.status !== "sold" ? (
                      <div className="flex justify-end gap-2">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/sell/${listing.id}/edit`}>Edit</Link>
                        </Button>
                        <DeleteListingButton listingId={listing.id} />
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
