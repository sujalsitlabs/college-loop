import Link from "next/link";
import { SupportForm } from "@/components/support-form";

export function SiteFooter({ signedIn }: { signedIn: boolean }) {
  return (
    <footer className="mt-16 border-t bg-secondary/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-2">
        <div>
          <p className="text-lg font-semibold">College Loop</p>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Hyperlocal marketplace exclusively for students of Siddaganga Institute of Technology, Tumakuru.
            Buy and sell used campus essentials. Payments go directly to the seller via UPI.
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <Link href="/browse" className="text-primary hover:underline">
              Browse listings
            </Link>
            <Link href="/support" className="text-primary hover:underline">
              Support
            </Link>
            <Link href="/admin" className="text-primary hover:underline">
              Admin
            </Link>
          </div>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">Need help?</p>
          {signedIn ? (
            <SupportForm compact />
          ) : (
            <p className="text-sm text-muted-foreground">
              <Link href="/login" className="text-primary hover:underline">
                Sign in
              </Link>{" "}
              to send a support ticket to the College Loop admin team.
            </p>
          )}
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} College Loop · SIT Tumakuru students only
      </div>
    </footer>
  );
}
