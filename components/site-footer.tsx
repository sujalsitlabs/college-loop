import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, MapPin, Building2 } from "lucide-react";
import { SupportForm } from "@/components/support-form";
import { CAMPUS_LANDMARKS, HOSTEL_BLOCKS } from "@/lib/constants";

export function SiteFooter({ signedIn }: { signedIn: boolean }) {
  return (
    <footer className="mt-20 border-t border-border/80 bg-card/60 backdrop-blur-sm">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-2">
        {/* Left Column: Brand & College Crest */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-indigo-800 p-1 shadow-sm">
              <Image src="/college-loop-icon.svg" alt="College Loop" width={32} height={32} />
            </div>
            <div className="h-8 w-px bg-border" />
            <div className="flex items-center gap-2">
              <Image
                src="/sit-logo.png"
                alt="SIT Tumakuru"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
              <div>
                <span className="font-bold text-foreground text-sm tracking-tight block">
                  Siddaganga Institute of Technology
                </span>
                <p className="text-[11px] text-muted-foreground">
                  Work is Worship &middot; Tumakuru, Karnataka
                </p>
              </div>
            </div>
          </div>

          <p className="max-w-md text-sm text-muted-foreground leading-relaxed">
            A zero-commission campus exchange platform connecting SIT seniors and juniors. Circulate textbooks,
            engineering equipment, and hostel essentials sustainably across all 5 hostel blocks and campus landmarks.
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground">
            <Link href="/browse" className="text-primary hover:underline">
              Browse Deals
            </Link>
            <span>&bull;</span>
            <Link href="/sell/new" className="text-primary hover:underline">
              Post an Item
            </Link>
            <span>&bull;</span>
            <Link href="/support" className="text-primary hover:underline">
              Student Support
            </Link>
            <span>&bull;</span>
            <Link href="/admin" className="text-primary hover:underline">
              Admin Portal
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-muted-foreground">
            <span className="font-semibold text-foreground flex items-center gap-1">
              <Building2 className="h-3 w-3 text-primary" /> SIT Hostels:
            </span>
            {HOSTEL_BLOCKS.map((h) => (
              <span key={h} className="rounded bg-muted px-1.5 py-0.5">
                {h.replace(" Block", "")}
              </span>
            ))}
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            100% Closed Campus Network (1SI / 4SI USN)
          </div>
        </div>

        {/* Right Column: Support & Assistance */}
        <div className="space-y-3">
          <p className="text-sm font-bold text-foreground">Need Assistance or Report an Issue?</p>
          {signedIn ? (
            <SupportForm compact />
          ) : (
            <div className="rounded-2xl border border-border/80 bg-muted/30 p-5 space-y-2">
              <p className="text-sm text-muted-foreground">
                Have questions about UPI payment, item condition, or campus handoffs?
              </p>
              <div className="pt-1">
                <Link
                  href="/login"
                  className="inline-flex items-center text-xs font-semibold text-primary hover:underline"
                >
                  Sign in with your USN to open a support ticket &rarr;
                </Link>
              </div>
            </div>
          )}

          {/* Quick Pickup Landmarks */}
          <div className="rounded-xl border border-border/60 bg-card p-3.5 space-y-2">
            <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-blue-500" />
              SIT Meeting &amp; Pickup Landmarks:
            </p>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {CAMPUS_LANDMARKS.map((spot) => (
                <span key={spot} className="rounded-md border border-border/70 bg-muted/50 px-2 py-0.5 text-muted-foreground">
                  {spot}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border/60 py-5 text-center text-xs text-muted-foreground">
        <p className="flex items-center justify-center gap-1">
          &copy; {new Date().getFullYear()} College Loop &middot; Built with pride for SIT Tumakuru students
        </p>
      </div>
    </footer>
  );
}
