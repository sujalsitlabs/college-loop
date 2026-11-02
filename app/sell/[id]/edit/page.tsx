import { notFound } from "next/navigation";
import { ListingForm } from "@/components/listing-form";
import { requireProfile } from "@/lib/auth";
import { getCategories, getListingById } from "@/lib/queries";

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireProfile();
  const { id } = await params;
  const [listing, categories] = await Promise.all([getListingById(id), getCategories()]);
  if (!listing || listing.seller_id !== profile.id) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Edit listing</h1>
        <p className="text-sm text-muted-foreground">Saving sends it back to Pending approval.</p>
      </div>
      <ListingForm profile={profile} categories={categories} listing={listing} />
    </div>
  );
}
