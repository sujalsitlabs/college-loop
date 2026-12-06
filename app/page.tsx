import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  IndianRupee,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
  BookOpen,
  Bike,
  Compass,
  Laptop,
  Bed,
  Shirt,
  Building2,
  MapPin,
  TrendingDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListingGrid } from "@/components/listing-card";
import { EmptyState } from "@/components/empty-state";
import { SavingsCalculator } from "@/components/savings-calculator";
import { getCategories, getListings } from "@/lib/queries";
import { getProfile } from "@/lib/auth";
import { CAMPUS_LANDMARKS, HOSTEL_BLOCKS } from "@/lib/constants";

// Category icon map for rich visual display
const categoryIcons: Record<string, { icon: typeof BookOpen; color: string; bg: string }> = {
  books: { icon: BookOpen, color: "text-blue-500", bg: "bg-blue-500/10" },
  textbooks: { icon: BookOpen, color: "text-blue-500", bg: "bg-blue-500/10" },
  cycles: { icon: Bike, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  electronics: { icon: Laptop, color: "text-indigo-500", bg: "bg-indigo-500/10" },
  "lab-equipment": { icon: Compass, color: "text-amber-500", bg: "bg-amber-500/10" },
  hostel: { icon: Bed, color: "text-rose-500", bg: "bg-rose-500/10" },
  clothing: { icon: Shirt, color: "text-purple-500", bg: "bg-purple-500/10" },
};

export default async function HomePage() {
  const [profile, categories, featured, sold] = await Promise.all([
    getProfile(),
    getCategories(),
    getListings({ status: "available" }),
    getListings({ status: "sold" }),
  ]);

  return (
    <div className="space-y-16 pb-12">
      {/* ================= HERO SECTION ================= */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-950 px-6 py-14 text-white shadow-2xl sm:px-12 sm:py-20">
        {/* Glow & Backdrop Orbs */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative z-10 max-w-3xl space-y-6">
          {/* Badge with SIT Emblem */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-blue-200 backdrop-blur-md">
            <Image
              src="/sit-logo.png"
              alt="SIT Emblem"
              width={22}
              height={22}
              className="h-5 w-5 object-contain rounded-full bg-white/20 p-0.5"
            />
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            SIT Tumakuru Exclusive &middot; 100% USN Verified
          </div>

          {/* Headline */}
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl sm:leading-[1.15]">
            Campus Gear, Looping From{" "}
            <span className="bg-gradient-to-r from-sky-300 via-blue-200 to-cyan-300 bg-clip-text text-transparent">
              Seniors to Juniors.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="max-w-xl text-base text-blue-100/90 sm:text-lg leading-relaxed">
            Drafters, VTU textbooks, bicycles, and lab kits at 50&ndash;70% off. Scan the seller&apos;s UPI QR code
            directly with <span className="font-semibold text-white">zero middleman commission</span>.
          </p>

          {/* ================= HERO SEARCH BAR ================= */}
          <form
            action="/browse"
            method="GET"
            className="flex flex-col gap-2 rounded-2xl border border-white/20 bg-white/10 p-2 backdrop-blur-md sm:flex-row sm:items-center sm:gap-2 shadow-lg"
          >
            <div className="relative flex flex-1 items-center">
              <Search className="absolute left-3.5 h-4 w-4 text-blue-200" />
              <input
                type="text"
                name="q"
                placeholder="Search drafter, cycle, calculator, VTU books..."
                className="w-full rounded-xl bg-transparent py-2.5 pl-10 pr-4 text-sm text-white placeholder-blue-200/70 outline-none focus:bg-white/10 transition"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                name="category"
                className="h-10 rounded-xl border-0 bg-white/20 px-3 text-xs font-medium text-white outline-none cursor-pointer hover:bg-white/30 transition"
                defaultValue=""
              >
                <option value="" className="text-slate-900">
                  All Categories
                </option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug} className="text-slate-900">
                    {cat.name}
                  </option>
                ))}
              </select>

              <Button
                type="submit"
                size="default"
                className="h-10 rounded-xl bg-white text-blue-900 font-bold hover:bg-blue-50 shadow-md transition active:scale-95 px-5"
              >
                Search
              </Button>
            </div>
          </form>

          {/* CTA Quick Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button asChild size="lg" className="rounded-xl bg-blue-500 hover:bg-blue-400 text-white font-semibold shadow-lg shadow-blue-500/30 gap-2">
              <Link href="/browse">
                Browse All Items <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-xl border-white/30 bg-white/5 text-white backdrop-blur-sm hover:bg-white/15 gap-2"
            >
              <Link href={profile ? "/sell/new" : "/signup"}>
                <PlusCircle className="h-4 w-4" />
                {profile ? "Post an Item" : "Join with SIT USN"}
              </Link>
            </Button>
          </div>

          {/* Live Trust Metrics */}
          <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-xs sm:text-sm font-medium text-blue-100">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span><strong>0%</strong> Commission</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              <span><strong>100%</strong> SIT Verified</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-cyan-300" />
              <span><strong>Hostel</strong> Handshake</span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CATEGORIES SECTION ================= */}
      <section className="space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Shop By Category</h2>
            <p className="text-sm text-muted-foreground mt-0.5">Everything you need for this semester, already on campus.</p>
          </div>
          <Link href="/browse" className="text-sm font-semibold text-primary hover:underline">
            View all &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {categories.map((category) => {
            const meta = categoryIcons[category.slug] || {
              icon: BookOpen,
              color: "text-blue-500",
              bg: "bg-blue-500/10",
            };
            const Icon = meta.icon;

            return (
              <Link
                key={category.id}
                href={`/browse?category=${category.slug}`}
                className="group flex flex-col items-center justify-center rounded-2xl border border-border/80 bg-card p-4 text-center transition-all duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-md"
              >
                <div className={`mb-2.5 flex h-12 w-12 items-center justify-center rounded-xl ${meta.bg} ${meta.color} transition-transform group-hover:scale-110`}>
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  {category.name}
                </span>
                <span className="mt-1 text-[11px] text-muted-foreground">SIT Listings</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ================= HOW IT WORKS (3-STEP LOOP) ================= */}
      <section className="rounded-3xl border border-border/80 bg-gradient-to-b from-card to-muted/30 p-6 sm:p-10 shadow-sm">
        <div className="mx-auto max-w-xl text-center space-y-2 mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">Simple &amp; Safe</span>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            How College Loop Works
          </h2>
          <p className="text-sm text-muted-foreground">
            No shipping fees, no waiting. Transactions happen right inside the SIT Tumakuru campus.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="relative rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-base font-bold text-white shadow-md shadow-blue-500/20">
              1
            </span>
            <h3 className="mt-4 font-bold text-foreground">Snap &amp; List in 30s</h3>
            <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
              Seniors take a quick photo of used gear, set a fair price, and tag their SIT hostel block (Lalbahadur Shastri, Basaveshwara, etc.).
            </p>
          </div>

          <div className="relative rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-base font-bold text-white shadow-md shadow-indigo-500/20">
              2
            </span>
            <h3 className="mt-4 font-bold text-foreground">Live Chat &amp; Make an Offer</h3>
            <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
              Juniors can negotiate directly inside College Loop&apos;s <strong>inbuilt Live Chat</strong> and send instant 10%&ndash;30% offers.
            </p>
          </div>

          <div className="relative rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-base font-bold text-white shadow-md shadow-emerald-500/20">
              3
            </span>
            <h3 className="mt-4 font-bold text-foreground">Meet at SIT Landmarks</h3>
            <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
              Meet safely at SIT Main Gate, SIT Back Gate, Anna Shop, SIT Canteen, or SIT Coffee Shop. Inspect and scan UPI QR directly.
            </p>
          </div>
        </div>
      </section>

      {/* ================= SIT HOSTELS & CAMPUS LANDMARKS ================= */}
      <section className="grid gap-6 md:grid-cols-2">
        {/* SIT Hostels */}
        <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-primary">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-foreground text-lg">Official SIT Hostels</h3>
                <p className="text-xs text-muted-foreground">Seamless delivery between senior &amp; junior rooms</p>
              </div>
            </div>
            <Image src="/sit-logo.png" alt="SIT Emblem" width={28} height={28} className="object-contain" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            {HOSTEL_BLOCKS.map((block) => (
              <div
                key={block}
                className="flex items-center gap-2 rounded-xl border border-border/60 bg-muted/30 p-2.5 text-xs font-medium text-foreground hover:border-primary/40 hover:bg-muted/60 transition"
              >
                <Bed className="h-4 w-4 text-primary shrink-0" />
                <span className="truncate">{block}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Campus Pickup Landmarks */}
        <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-foreground text-lg">Official SIT Pickup Spots</h3>
                <p className="text-xs text-muted-foreground">Safe daylight public meetup points on campus</p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-600">Verified Safe</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            {CAMPUS_LANDMARKS.map((landmark) => (
              <div
                key={landmark}
                className="flex items-center gap-2 rounded-xl border border-border/60 bg-muted/30 p-2.5 text-xs font-semibold text-foreground hover:border-emerald-500/40 hover:bg-muted/60 transition"
              >
                <Compass className="h-4 w-4 text-emerald-600 shrink-0" />
                <span className="truncate">{landmark}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CAMPUS SAVINGS CALCULATOR ================= */}
      <section className="space-y-4">
        <div className="mx-auto max-w-xl text-center space-y-1 mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Interactive Calculator
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Estimate Your Semester Savings
          </h2>
          <p className="text-sm text-muted-foreground">
            See how much you save by looping engineering gear from seniors instead of buying brand new.
          </p>
        </div>
        <SavingsCalculator />
      </section>

      {/* ================= FEATURED LISTINGS ================= */}
      <section className="space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Active Campus Listings</h2>
              <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3 w-3" /> Available
              </span>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">Recently listed by verified SIT students.</p>
          </div>
          <Link href="/browse" className="text-sm font-semibold text-primary hover:underline">
            Browse all ({featured.length}) &rarr;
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

      {/* ================= RECENTLY SOLD ================= */}
      <section className="space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Recently Looped Items</h2>
            <p className="text-sm text-muted-foreground mt-0.5">Deals completed inside SIT hostels and campus.</p>
          </div>
          <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> Circular Economy in Action
          </span>
        </div>

        {sold.length ? (
          <ListingGrid listings={sold.slice(0, 4)} showStatus />
        ) : (
          <div className="rounded-2xl border border-dashed border-border/80 bg-muted/20 p-8 text-center text-sm text-muted-foreground">
            Completed student deals will appear here once confirmed by sellers.
          </div>
        )}
      </section>
    </div>
  );
}
