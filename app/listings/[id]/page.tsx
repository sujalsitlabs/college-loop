import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  Compass,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  QrCode,
  Shield,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListingStatusBadge } from "@/components/status-badge";
import { WishlistButton } from "@/components/wishlist-button";
import { ListingGallery, ShareButtons } from "@/components/listing-detail-client";
import { MakeOfferDialog } from "@/components/make-offer-dialog";
import { ChatWithSellerButton } from "@/components/chat-with-seller-button";
import { getProfile } from "@/lib/auth";
import { getListingById, getListingConversationCount, getWishlistIds } from "@/lib/queries";
import { CAMPUS_LANDMARKS, CONDITIONS } from "@/lib/constants";
import { formatINR } from "@/lib/utils";

const conditionBadges: Record<string, { label: string; desc: string; color: string }> = {
  like_new: {
    label: "Like New",
    desc: "Barely used, zero damage or marks. Works perfectly.",
    color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
  good: {
    label: "Good",
    desc: "Minor cosmetic signs of normal semester use. Fully functional.",
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  },
  fair: {
    label: "Fair",
    desc: "Noticeable wear, scratches, or highlighting, but fully usable.",
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  },
  needs_repair: {
    label: "Needs Repair",
    desc: "Requires servicing or minor parts replacement before use.",
    color: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  },
};

export default async function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = await getListingById(id);
  if (!listing) notFound();

  const profile = await getProfile();
  const [wishlisted, sellerChatCount] = await Promise.all([
    profile ? getWishlistIds(profile.id).then((ids) => ids.includes(listing.id)) : Promise.resolve(false),
    profile && listing.seller_id === profile.id
      ? getListingConversationCount(listing.id, profile.id)
      : Promise.resolve(0),
  ]);
  const conditionMeta = conditionBadges[listing.condition] || {
    label: listing.condition,
    desc: "Condition specified by seller.",
    color: "bg-muted text-muted-foreground border-border",
  };
  const images = listing.images?.length ? listing.images : [""];

  return (
    <div className="space-y-8 pb-12">
      {/* Breadcrumb Navigation & SIT Seal */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-muted-foreground">
        <div className="flex items-center gap-2">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <Link href="/browse" className="hover:text-foreground">Browse</Link>
          {listing.category && (
            <>
              <span>/</span>
              <Link href={`/browse?category=${listing.category.slug}`} className="hover:text-foreground">
                {listing.category.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-foreground truncate max-w-[200px]">{listing.title}</span>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
          <Image src="/sit-logo.png" alt="SIT Emblem" width={14} height={14} className="h-3.5 w-3.5 object-contain" />
          <span>SIT Campus Verified</span>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        {/* ================= LEFT: IMAGE GALLERY & DESCRIPTION ================= */}
        <div className="space-y-8">
          {/* Gallery */}
          <ListingGallery
            images={images}
            title={listing.title}
            categoryName={listing.category?.name}
          />

          {/* Detailed Item Description */}
          <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-foreground">Item Description &amp; Details</h2>
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
              {listing.description}
            </div>

            <div className="pt-4 border-t border-border/60 flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                Listed on {new Date(listing.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Condition Verified by Seller
              </span>
            </div>
          </div>

          {/* SIT Campus Landmark Pickup Spots Card */}
          <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-foreground font-bold text-base">
                <MapPin className="h-5 w-5 text-blue-600" />
                <span>Popular SIT Landmark Pickup Spots</span>
              </div>
              <span className="text-xs text-muted-foreground font-medium">Campus Safe Handshakes</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Coordinate with the seller to meet at any of these public, student-friendly spots on the SIT Tumakuru campus:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 pt-1">
              {CAMPUS_LANDMARKS.map((spot) => (
                <div
                  key={spot}
                  className="flex items-center gap-2 rounded-xl border border-border/70 bg-muted/40 p-2.5 text-xs font-semibold text-foreground hover:border-primary/40 transition"
                >
                  <Compass className="h-4 w-4 text-primary shrink-0" />
                  <span>{spot}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Campus Safety Notice */}
          <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-blue-700 dark:text-blue-300">
              <Shield className="h-4 w-4" />
              SIT Tumakuru Safe Handoff Guidelines
            </div>
            <ul className="grid gap-2 text-xs text-blue-900/80 dark:text-blue-200/80 leading-relaxed sm:grid-cols-2">
              <li className="flex items-start gap-1.5">
                <span className="font-bold text-blue-600 dark:text-blue-400">&bull;</span>
                Meet during daytime at public campus spots (Main Canteen, Anna Shop, Coffee Shop).
              </li>
              <li className="flex items-start gap-1.5">
                <span className="font-bold text-blue-600 dark:text-blue-400">&bull;</span>
                Inspect the drafter, cycle, or book condition before completing the UPI transfer.
              </li>
              <li className="flex items-start gap-1.5">
                <span className="font-bold text-blue-600 dark:text-blue-400">&bull;</span>
                Scan the seller&apos;s UPI QR directly. College Loop never charges fees or holds funds.
              </li>
              <li className="flex items-start gap-1.5">
                <span className="font-bold text-blue-600 dark:text-blue-400">&bull;</span>
                Both parties are registered with verified SIT USNs for campus accountability.
              </li>
            </ul>
          </div>
        </div>

        {/* ================= RIGHT: PRICING, SELLER & ACTIONS ================= */}
        <div className="space-y-6">
          {/* Main Action Box */}
          <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-6">
            {/* Status & Category Tag */}
            <div className="flex items-center justify-between gap-2">
              <ListingStatusBadge status={listing.status} />
              {listing.category && (
                <span className="rounded-lg bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                  {listing.category.name}
                </span>
              )}
            </div>

            {/* Title & Price */}
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl leading-snug">
                {listing.title}
              </h1>
              <div className="mt-2 flex items-baseline gap-2">
                <p className="text-3xl font-black text-primary tracking-tight">
                  {formatINR(listing.price)}
                </p>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  50-70% below retail
                </span>
              </div>
            </div>

            {/* Condition Banner */}
            <div className={`rounded-xl border p-3 ${conditionMeta.color}`}>
              <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wide">
                <span>Condition: {conditionMeta.label}</span>
              </div>
              <p className="mt-1 text-xs opacity-90">{conditionMeta.desc}</p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2">
              {profile && listing.status === "available" && listing.seller_id !== profile.id ? (
                <>
                  <Button asChild size="lg" className="w-full gap-2 rounded-xl text-base font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/20 text-white">
                    <Link href={`/listings/${listing.id}/buy`}>
                      <ShoppingBag className="h-5 w-5" />
                      Buy Now
                    </Link>
                  </Button>

                  <div className="grid grid-cols-2 gap-2">
                    {/* Make an Offer in Live Chat */}
                    <MakeOfferDialog
                      listingId={listing.id}
                      title={listing.title}
                      price={listing.price}
                      sellerName={listing.seller?.full_name ?? undefined}
                    />

                    {/* Inbuilt Live Chat */}
                    <ChatWithSellerButton listingId={listing.id} label="Chat with Seller" />
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <WishlistButton listingId={listing.id} active={wishlisted} />
                    <Button asChild variant="ghost" size="sm" className="rounded-xl text-xs text-muted-foreground gap-1">
                      <Link href={`/listings/${listing.id}/contact`}>
                        <Phone className="h-3.5 w-3.5" />
                        <span>Seller Phone &amp; Details</span>
                      </Link>
                    </Button>
                  </div>
                </>
              ) : profile && listing.seller_id === profile.id ? (
                <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-center text-sm font-semibold text-blue-700 dark:text-blue-300 space-y-3">
                  <p>This is your listing. Manage it or reply to buyer inquiries.</p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <Button asChild size="sm" variant="outline" className="rounded-lg">
                      <Link href={`/sell/${listing.id}/edit`}>Edit Listing</Link>
                    </Button>
                    <Button asChild size="sm" className="rounded-lg gap-1.5">
                      <Link href="/messages">
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Buyer Chats{sellerChatCount > 0 ? ` (${sellerChatCount})` : ""}</span>
                      </Link>
                    </Button>
                  </div>
                </div>
              ) : profile ? (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-rose-600 dark:text-rose-400">
                    This item has been marked as sold.
                  </span>
                  <WishlistButton listingId={listing.id} active={wishlisted} />
                </div>
              ) : (
                <div className="space-y-3">
                  <Button asChild size="lg" className="w-full rounded-xl font-bold bg-primary hover:bg-primary/90 text-white shadow-md">
                    <Link href={`/login?next=/listings/${listing.id}`}>
                      Sign in with SIT USN to Buy
                    </Link>
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    Only verified SIT Tumakuru students can purchase items.
                  </p>
                </div>
              )}
            </div>

            {/* Share Tool */}
            <div className="pt-4 border-t border-border/60">
              <p className="text-xs font-semibold text-muted-foreground mb-2">Share this campus deal:</p>
              <ShareButtons title={listing.title} price={listing.price} />
            </div>
          </div>

          {/* ================= VERIFIED SELLER PROFILE CARD ================= */}
          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Seller Verification</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <BadgeCheck className="h-3.5 w-3.5" /> USN Verified
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 font-bold text-white shadow-md shadow-blue-500/20 text-lg">
                {listing.seller?.full_name ? listing.seller.full_name.charAt(0).toUpperCase() : "S"}
              </div>
              <div>
                <p className="font-bold text-foreground text-base">
                  {listing.seller?.full_name ?? "SIT Student"}
                </p>
                <p className="text-xs text-muted-foreground">
                  USN: <span className="font-mono font-semibold text-foreground">{listing.seller?.usn ?? "Verified"}</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-border/50 text-muted-foreground">
              {listing.seller?.branch && (
                <div className="rounded-lg bg-muted/60 p-2">
                  <span className="block text-[10px] uppercase font-semibold text-muted-foreground/70">Department</span>
                  <span className="font-semibold text-foreground">{listing.seller.branch} Engineering</span>
                </div>
              )}
              {listing.seller?.year && (
                <div className="rounded-lg bg-muted/60 p-2">
                  <span className="block text-[10px] uppercase font-semibold text-muted-foreground/70">Academic Year</span>
                  <span className="font-semibold text-foreground">Year {listing.seller.year}</span>
                </div>
              )}
            </div>

            <p className="text-[11px] text-muted-foreground/90 italic">
              Seller&apos;s phone number and UPI QR code are revealed securely when initiating checkout or contacting.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
