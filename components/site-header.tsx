"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, Moon, PlusCircle, Repeat2, Sun, Sparkles } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { signOutAction } from "@/lib/actions/auth";
import { createClient } from "@/lib/supabase/client";
import { initials } from "@/lib/utils";
import type { Profile } from "@/lib/types";

const studentLinks = [
  { href: "/browse", label: "Browse" },
  { href: "/messages", label: "Messages" },
  { href: "/sell", label: "My Listings" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/orders", label: "Orders" },
  { href: "/support", label: "Support" },
];

export function SiteHeader({
  profile,
  unreadMessages = 0,
}: {
  profile: Profile | null;
  unreadMessages?: number;
}) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(unreadMessages);

  useEffect(() => {
    setUnreadCount(unreadMessages);
  }, [unreadMessages]);

  useEffect(() => {
    if (!profile?.id) return;
    const supabase = createClient();

    const refreshUnread = async () => {
      const { data: convs } = await supabase
        .from("conversations")
        .select("id")
        .or(`buyer_id.eq.${profile.id},seller_id.eq.${profile.id}`);
      if (!convs?.length) {
        setUnreadCount(0);
        return;
      }
      const { count } = await supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .in("conversation_id", convs.map((c) => c.id as string))
        .neq("sender_id", profile.id)
        .is("read_at", null);
      setUnreadCount(count ?? 0);
    };

    const channel = supabase
      .channel(`header-unread-${profile.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => {
        void refreshUnread();
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [profile?.id]);

  const links = profile
    ? profile.role === "admin"
      ? [...studentLinks, { href: "/admin", label: "Admin Panel" }]
      : studentLinks
    : [
        { href: "/browse", label: "Browse" },
        { href: "/login", label: "Login" },
      ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
        {/* Brand Logo & Name */}
        <Link href="/" className="group flex items-center gap-2.5 transition">
          <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 p-1 shadow-md shadow-blue-500/20 transition-transform group-hover:scale-105">
            <Image
              src="/college-loop-icon.svg"
              alt="College Loop Logo"
              width={34}
              height={34}
              className="h-full w-full object-contain"
              priority
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-bold tracking-tight text-foreground">
              <span>College Loop</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                <Image
                  src="/sit-logo.png"
                  alt="SIT"
                  width={13}
                  height={13}
                  className="h-3 w-3 object-contain"
                />
                <span>SIT</span>
              </span>
            </div>
            <p className="text-[11px] font-medium text-muted-foreground">Campus Resale &middot; USN Verified</p>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => {
            const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <span>{link.label}</span>
                {link.href === "/messages" && unreadCount > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Sell Button - Fast Call-To-Action */}
          <Button
            asChild
            size="sm"
            className="hidden sm:inline-flex gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-4 font-semibold text-white shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-blue-500/30 transition-all active:scale-95"
          >
            <Link href={profile ? "/sell/new" : "/login?next=/sell/new"}>
              <PlusCircle className="h-4 w-4" />
              <span>Sell Item</span>
            </Link>
          </Button>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-full"
            aria-label="Toggle theme"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-amber-500" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-blue-400" />
          </Button>

          {profile ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 rounded-full px-2 hover:bg-muted">
                  <Avatar className="h-8 w-8 ring-2 ring-primary/20">
                    <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                      {initials(profile.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-[8rem] truncate text-sm font-medium sm:inline">
                    {profile.full_name.split(" ")[0]}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-1.5 shadow-xl">
                <DropdownMenuLabel className="p-2">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-foreground">{profile.full_name}</p>
                    <span className="rounded bg-primary/10 px-1 py-0.5 text-[10px] font-bold text-primary">
                      {profile.usn}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-normal text-muted-foreground truncate">{profile.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/dashboard" className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-blue-500" />
                    <span>Student Dashboard</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/messages" className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <MessageCircle className="h-4 w-4 text-emerald-500" />
                      <span>Messages &amp; Chats</span>
                    </span>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/sell">My Active Listings</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/orders">My Orders & Receipts</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/profile">Edit Profile & UPI</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/choose-mode">
                    <Repeat2 className="h-4 w-4" /> Switch Buy / Sell
                  </Link>
                </DropdownMenuItem>
                {profile.role === "admin" && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className="cursor-pointer text-indigo-600 dark:text-indigo-400 font-semibold">
                      <Link href="/admin">Campus Admin Portal</Link>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer text-destructive focus:text-destructive"
                  onSelect={(event) => {
                    event.preventDefault();
                    void signOutAction();
                  }}
                >
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild size="sm" className="hidden rounded-full font-semibold sm:inline-flex">
              <Link href="/signup">Join with USN</Link>
            </Button>
          )}

          {/* Mobile Menu Sheet */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg lg:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] p-6">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-primary p-1 shadow-sm">
                  <Image src="/college-loop-icon.svg" alt="College Loop" width={26} height={26} />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">College Loop</h3>
                  <p className="text-xs text-muted-foreground">SIT Tumakuru Marketplace</p>
                </div>
              </div>

              <div className="mt-6">
                <Button asChild className="w-full gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold text-white shadow-md">
                  <Link href={profile ? "/sell/new" : "/signup"} onClick={() => setOpen(false)}>
                    <PlusCircle className="h-4 w-4" />
                    <span>Post a New Listing</span>
                  </Link>
                </Button>
              </div>

              <nav className="mt-6 flex flex-col gap-1.5">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    <span>{link.label}</span>
                    {link.href === "/messages" && unreadCount > 0 && (
                      <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                ))}
                {profile ? (
                  <>
                    <div className="my-2 border-t border-border" />
                    <Link
                      href="/dashboard"
                      onClick={() => setOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                    >
                      Student Dashboard
                    </Link>
                    <Link
                      href="/profile"
                      onClick={() => setOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                    >
                      Profile & UPI Settings
                    </Link>
                  </>
                ) : (
                  <>
                    <div className="my-2 border-t border-border" />
                    <Link
                      href="/signup"
                      onClick={() => setOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/10"
                    >
                      Register with SIT USN
                    </Link>
                  </>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
