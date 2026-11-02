import { ListingStatusBadge } from "@/components/status-badge";
import { AdminListingActions } from "@/components/admin-listing-actions";
import { getAdminListings } from "@/lib/queries";
import { formatINR } from "@/lib/utils";

export default async function AdminListingsPage() {
  const listings = await getAdminListings();
  return (
    <div className="overflow-hidden rounded-xl border">
      <table className="w-full text-sm">
        <thead className="bg-muted/60 text-left">
          <tr>
            <th className="p-3">Listing</th>
            <th className="p-3">Seller</th>
            <th className="p-3">Price</th>
            <th className="p-3">Status</th>
            <th className="p-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {listings.map((listing) => (
            <tr key={listing.id} className="border-t align-top">
              <td className="p-3">
                <p className="font-medium">{listing.title}</p>
                <p className="text-xs text-muted-foreground">{listing.category?.name}</p>
              </td>
              <td className="p-3">
                {listing.seller?.full_name}
                <p className="text-xs text-muted-foreground">{listing.seller?.usn}</p>
              </td>
              <td className="p-3">{formatINR(listing.price)}</td>
              <td className="p-3">
                <ListingStatusBadge status={listing.status} />
              </td>
              <td className="p-3">
                <AdminListingActions listingId={listing.id} status={listing.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
