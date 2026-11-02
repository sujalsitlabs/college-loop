import Link from "next/link";
import { ArrowRight, IndianRupee, ShieldCheck, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListingGrid } from "@/components/listing-card";
import { EmptyState } from "@/components/empty-state";
import { getCategories, getListings } from "@/lib/queries";
import { getProfile } from "@/lib/auth";

export default async function HomePage() {
  const [profile, categories, featured, sold] = await Promise.all([
    getProfile(),
    getCategories(),
    getListings({ status: "available" }),
    getListings({ status: "sold" }),
  ]);

  return (
    <div className="space-y-14">
      <section className="overflow-hidden rounded-3xl bg-primary px-6 py-12 text-primary-foreground sm:px-12">
        <p className="text-sm uppercase tracking-wide text-blue-100">SIT Tumakuru · USN verified</p>
        <h1 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight sm:text-5xl">
          Campus stuff, looping from seniors to juniors.
        </h1>
        <p className="mt-4 max-w-xl text-blue-100">
          College Loop is the hyperlocal marketplace for Siddaganga Institute of Technology. List what you no
          longer need. Pay the seller directly on UPI — no platform wallet.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" variant="secondary">
            <Link href="/browse">
              Browse listings <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10">
            <Link href={profile ? "/sell/new" : "/signup"}>{profile ? "Sell an item" : "Join with USN"}</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: ShieldCheck, title: "SIT only", text: "Every account is tied to a valid 1SI / 4SI USN." },
          { icon: IndianRupee, title: "Direct UPI", text: "Scan the seller QR. Money never sits with College Loop." },
          { icon: Smartphone, title: "Hostel pickup", text: "Call or WhatsApp the seller after you pay." },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border bg-card p-5">
            <item.icon className="h-5 w-5 text-primary" />
            <h3 className="mt-3 font-semibold">{item.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
          </div>
        ))}
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Shop by category</h2>
            <p className="text-sm text-muted-foreground">Textbooks to lab kits — all on campus.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/browse?category=${category.slug}`}
              className="rounded-xl border bg-secondary/60 px-3 py-4 text-center text-sm font-medium hover:border-primary hover:text-primary"
            >
              {category.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-semibold">Featured listings</h2>
          <Link href="/browse" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </div>
        {featured.length ? (
          <ListingGrid listings={featured.slice(0, 8)} />
        ) : (
          <EmptyState
            title="No listings yet"
            description="Be the first SIT student to list a textbook, gadget, or hostel essential."
            actionHref={profile ? "/sell/new" : "/signup"}
            actionLabel="Create a listing"
          />
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Recently sold</h2>
        {sold.length ? (
          <ListingGrid listings={sold.slice(0, 4)} showStatus />
        ) : (
          <EmptyState title="Nothing sold yet" description="Completed UPI deals will show up here." />
        )}
      </section>
    </div>
  );
}
