import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminListings, getAllOrders, getAllTickets, getAllUsers } from "@/lib/queries";
import { SeedDemoButton } from "@/components/seed-demo-button";

export default async function AdminHomePage() {
  const [listings, users, orders, tickets] = await Promise.all([
    getAdminListings(),
    getAllUsers(),
    getAllOrders(),
    getAllTickets(),
  ]);

  const pending = listings.filter((l) => l.status === "pending").length;
  const openTickets = tickets.filter((t) => t.status !== "resolved").length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pending listings</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{pending}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Students</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{users.length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Transactions</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{orders.length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Open tickets</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{openTickets}</CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Demo data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            After you run <code>supabase/seed.sql</code> for categories, you can insert sample campus listings owned
            by this admin account.
          </p>
          <SeedDemoButton />
        </CardContent>
      </Card>
    </div>
  );
}
