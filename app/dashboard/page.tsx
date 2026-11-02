import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SupportForm } from "@/components/support-form";
import { requireProfile } from "@/lib/auth";
import { getListings, getOrdersForUser, getMyTickets } from "@/lib/queries";

export default async function DashboardPage() {
  const profile = await requireProfile();
  const [orders, tickets, mine] = await Promise.all([
    getOrdersForUser(profile.id),
    getMyTickets(profile.id),
    getListings({ sellerId: profile.id }),
  ]);

  const openOrders = orders.filter((o) => o.status !== "completed" && o.status !== "cancelled").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Hello, {profile.full_name.split(" ")[0]}</h1>
        <p className="text-muted-foreground">
          {profile.usn} · {profile.preferred_mode ? `Mode: ${profile.preferred_mode}` : "Pick buy or sell"}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link href="/browse">Buy</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/sell">Sell</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/choose-mode">Switch mode</Link>
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">My listings</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{mine.length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Open orders</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{openOrders}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Support tickets</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{tickets.length}</CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Need help?</CardTitle>
        </CardHeader>
        <CardContent>
          <SupportForm />
        </CardContent>
      </Card>
    </div>
  );
}
