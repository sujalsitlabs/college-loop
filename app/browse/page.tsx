import { EmptyState } from "@/components/empty-state";
import { ListingGrid } from "@/components/listing-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getCategories, getListings } from "@/lib/queries";

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; min?: string; max?: string }>;
}) {
  const params = await searchParams;
  const [categories, listings] = await Promise.all([
    getCategories(),
    getListings({
      category: params.category,
      q: params.q,
      min: params.min ? Number(params.min) : undefined,
      max: params.max ? Number(params.max) : undefined,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Browse campus listings</h1>
        <p className="text-muted-foreground">Filter by category, search, and price. Only available items are shown.</p>
      </div>

      <form className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-4" action="/browse">
        <Input name="q" placeholder="Search textbooks, laptops…" defaultValue={params.q} />
        <select name="category" defaultValue={params.category ?? ""} className="h-10 rounded-md border bg-background px-3 text-sm">
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
        <Input name="min" type="number" placeholder="Min ₹" defaultValue={params.min} />
        <div className="flex gap-2">
          <Input name="max" type="number" placeholder="Max ₹" defaultValue={params.max} />
          <Button type="submit">Filter</Button>
        </div>
      </form>

      {listings.length ? (
        <ListingGrid listings={listings} />
      ) : (
        <EmptyState title="No matches" description="Try another category or a broader search." actionHref="/browse" actionLabel="Clear filters" />
      )}
    </div>
  );
}
