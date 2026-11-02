import { ListingForm } from "@/components/listing-form";
import { requireProfile } from "@/lib/auth";
import { getCategories } from "@/lib/queries";

export default async function NewListingPage() {
  const [profile, categories] = await Promise.all([requireProfile(), getCategories()]);
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Create listing</h1>
        <p className="text-sm text-muted-foreground">Submitted items are Pending until admin approval.</p>
      </div>
      <ListingForm profile={profile} categories={categories} />
    </div>
  );
}
