import Link from "next/link";
import { requireProfile } from "@/lib/auth";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/listings", label: "Listings" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/transactions", label: "Transactions" },
  { href: "/admin/support", label: "Support" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile();
  if (profile.role !== "admin") {
    return (
      <div className="rounded-xl border bg-card p-8 text-center">
        <h1 className="text-xl font-semibold">Admin only</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This area is for College Loop admins. Sign in with the seeded admin account or ask an existing admin to
          promote your USN.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Admin panel</p>
        <h1 className="text-2xl font-semibold">College Loop moderation</h1>
      </div>
      <nav className="flex flex-wrap gap-2">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-full border bg-card px-3 py-1.5 text-sm hover:border-primary hover:text-primary"
          >
            {link.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
