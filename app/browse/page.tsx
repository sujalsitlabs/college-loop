import Link from "next/link";
import {
  ArrowUpDown,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
} from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { ListingGrid } from "@/components/listing-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getCategories, getListings } from "@/lib/queries";
import { CONDITIONS } from "@/lib/constants";

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    q?: string;
    min?: string;
    max?: string;
    condition?: string;
    sort?: string;
  }>;
}) {
  const params = await searchParams;
  const [categories, listings] = await Promise.all([
    getCategories(),
    getListings({
      category: params.category,
      q: params.q,
      min: params.min ? Number(params.min) : undefined,
      max: params.max ? Number(params.max) : undefined,
      condition: params.condition,
      sort: params.sort,
    }),
  ]);

  const hasActiveFilters = Boolean(
    params.q || params.category || params.min || params.max || params.condition || params.sort
  );

  return (
    <div className="space-y-8 pb-12">
      {/* ================= PAGE HEADER ================= */}
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            Live SIT Campus Marketplace
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Browse Student Listings
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Discover textbooks, electronics, cycles, and lab essentials from fellow SIT peers.
          </p>
        </div>

        <div className="text-sm text-muted-foreground">
          Showing <span className="font-bold text-foreground">{listings.length}</span> verified items
        </div>
      </div>

      {/* ================= MAIN FILTER BAR ================= */}
      <div className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-sm space-y-4">
        <form className="space-y-4" action="/browse" method="GET">
          {/* Top Search & Primary Filters */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
            {/* Search Input */}
            <div className="relative sm:col-span-2 lg:col-span-5">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                name="q"
                placeholder="Search by title, author, model, or keywords..."
                defaultValue={params.q}
                className="pl-10 h-11 rounded-xl bg-background"
              />
            </div>

            {/* Category Select */}
            <div className="lg:col-span-3">
              <select
                name="category"
                defaultValue={params.category ?? ""}
                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground outline-none transition focus:border-primary cursor-pointer"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Condition Select */}
            <div className="lg:col-span-2">
              <select
                name="condition"
                defaultValue={params.condition ?? ""}
                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground outline-none transition focus:border-primary cursor-pointer"
              >
                <option value="">Any Condition</option>
                {CONDITIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort By Select */}
            <div className="lg:col-span-2">
              <select
                name="sort"
                defaultValue={params.sort ?? "newest"}
                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground outline-none transition focus:border-primary cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Bottom Price Range & Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/50">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground mr-1 flex items-center gap-1">
                <Filter className="h-3.5 w-3.5" /> Price (₹):
              </span>
              <Input
                name="min"
                type="number"
                placeholder="Min ₹"
                defaultValue={params.min}
                className="h-9 w-24 rounded-lg bg-background text-xs"
              />
              <span className="text-muted-foreground text-xs">to</span>
              <Input
                name="max"
                type="number"
                placeholder="Max ₹"
                defaultValue={params.max}
                className="h-9 w-24 rounded-lg bg-background text-xs"
              />
            </div>

            <div className="flex items-center gap-2">
              {hasActiveFilters && (
                <Button asChild variant="ghost" size="sm" className="h-9 gap-1 text-xs text-muted-foreground hover:text-foreground">
                  <Link href="/browse">
                    <RotateCcw className="h-3.5 w-3.5" /> Clear All
                  </Link>
                </Button>
              )}
              <Button type="submit" size="sm" className="h-9 rounded-lg font-semibold px-5 shadow-sm">
                Apply Filters
              </Button>
            </div>
          </div>
        </form>

        {/* Quick Category Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <Link
            href="/browse"
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              !params.category
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            All Items
          </Link>
          {categories.map((cat) => {
            const isSelected = params.category === cat.slug;
            return (
              <Link
                key={cat.id}
                href={`/browse?category=${cat.slug}${params.sort ? `&sort=${params.sort}` : ""}`}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  isSelected
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </div>
      </div>

      {/* ================= LISTINGS RESULT ================= */}
      {listings.length ? (
        <ListingGrid listings={listings} />
      ) : (
        <EmptyState
          title="No campus items match your filters"
          description="Try broadening your price range, searching for another keyword, or resetting category filters."
          actionHref="/browse"
          actionLabel="Clear all filters"
        />
      )}
    </div>
  );
}
