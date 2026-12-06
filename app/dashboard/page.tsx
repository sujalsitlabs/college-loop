import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Heart,
  MapPin,
  MessageCircle,
  Package,
  PlusCircle,
  Repeat2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SupportForm } from "@/components/support-form";
import { SavingsCalculator } from "@/components/savings-calculator";
import { requireProfile } from "@/lib/auth";
import { getListings, getOrdersForUser, getMyTickets, getUnreadMessageCount } from "@/lib/queries";
import { CAMPUS_LANDMARKS } from "@/lib/constants";

export default async function DashboardPage() {
  const profile = await requireProfile();
  const [orders, tickets, mine, unreadMessages] = await Promise.all([
    getOrdersForUser(profile.id),
    getMyTickets(profile.id),
    getListings({ sellerId: profile.id }),
    getUnreadMessageCount(profile.id),
  ]);

  const openOrders = orders.filter((o) => o.status !== "completed" && o.status !== "cancelled").length;
  const completedOrders = orders.filter((o) => o.status === "completed").length;

  return (
    <div className="space-y-8 pb-12">
      {/* Student Profile Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-950 p-6 sm:p-8 text-white shadow-xl">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 p-1 backdrop-blur-md border border-white/20 shadow-md">
              <Image src="/sit-logo.png" alt="SIT Emblem" width={48} height={48} className="object-contain" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Welcome, {profile.full_name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300 border border-emerald-400/30">
                  <BadgeCheck className="h-3.5 w-3.5" /> Verified SIT Student
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-blue-200">
                <span className="font-mono font-bold bg-white/10 px-2 py-0.5 rounded-md">USN: {profile.usn}</span>
                {profile.branch && <span>&bull; {profile.branch} Engineering</span>}
                {profile.year && <span>&bull; Year {profile.year}</span>}
                {profile.hostel_block && (
                  <span className="flex items-center gap-1 text-emerald-300 font-semibold">
                    <Building2 className="h-3.5 w-3.5" /> {profile.hostel_block}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button asChild size="sm" className="rounded-xl bg-white text-blue-900 font-bold hover:bg-blue-50 shadow-md">
              <Link href="/sell/new">
                <PlusCircle className="h-4 w-4 mr-1" /> Post Item
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline" className="rounded-xl border-white/30 text-white hover:bg-white/10">
              <Link href="/messages">
                <MessageCircle className="h-4 w-4 mr-1" />
                Live Chats{unreadMessages > 0 ? ` (${unreadMessages})` : ""}
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline" className="rounded-xl border-white/30 text-white hover:bg-white/10">
              <Link href="/browse">
                <ShoppingBag className="h-4 w-4 mr-1" /> Browse Deals
              </Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="rounded-xl text-blue-200 hover:text-white hover:bg-white/10">
              <Link href="/profile">Edit Profile</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border border-border/80 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
              <span>My Active Listings</span>
              <Package className="h-4 w-4 text-blue-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold text-foreground">{mine.length}</p>
            <Link href="/sell" className="text-xs text-primary font-semibold hover:underline mt-1 block">
              Manage inventory &rarr;
            </Link>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-border/80 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
              <span>Pending Orders</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold text-foreground">{openOrders}</p>
            <Link href="/orders" className="text-xs text-primary font-semibold hover:underline mt-1 block">
              View awaiting confirmation &rarr;
            </Link>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-border/80 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
              <span>Completed Deals</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold text-foreground">{completedOrders}</p>
            <p className="text-xs text-muted-foreground mt-1">Confirmed UPI transfers</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-border/80 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center justify-between">
              <span>Support Tickets</span>
              <FileText className="h-4 w-4 text-indigo-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold text-foreground">{tickets.length}</p>
            <Link href="/support" className="text-xs text-primary font-semibold hover:underline mt-1 block">
              Open queries &rarr;
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* ================= SAVINGS & CIRCULAR ECONOMY CALCULATOR ================= */}
      <SavingsCalculator />

      {/* SIT Campus Landmark Meeting Spots Quick Ref */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-foreground">
            <Compass className="h-5 w-5 text-blue-600" />
            <span>Designated SIT Campus Meeting Spots</span>
          </div>
          <span className="text-xs text-muted-foreground">Safe Handoff Zones</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Whenever you buy or sell on College Loop, meet in daylight at any of these verified SIT landmarks:
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {CAMPUS_LANDMARKS.map((spot) => (
            <span
              key={spot}
              className="rounded-xl border border-border/80 bg-muted/40 px-3 py-1.5 text-xs font-semibold text-foreground flex items-center gap-1.5"
            >
              <MapPin className="h-3.5 w-3.5 text-primary" />
              {spot}
            </span>
          ))}
        </div>
      </div>

      {/* Need Help Form */}
      <Card className="rounded-2xl border border-border/80 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Need Support or Have a Dispute?</CardTitle>
        </CardHeader>
        <CardContent>
          <SupportForm />
        </CardContent>
      </Card>
    </div>
  );
}
