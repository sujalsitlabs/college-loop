import { SupportForm } from "@/components/support-form";
import { TicketStatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireProfile } from "@/lib/auth";
import { getMyTickets } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export default async function SupportPage() {
  const profile = await requireProfile();
  const tickets = await getMyTickets(profile.id);

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>New support ticket</CardTitle>
        </CardHeader>
        <CardContent>
          <SupportForm />
        </CardContent>
      </Card>
      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Your tickets</h2>
        {tickets.length === 0 ? (
          <EmptyState title="No tickets" description="Reach the admin team from this form or the footer." />
        ) : (
          tickets.map((ticket) => (
            <Card key={ticket.id}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div>
                  <CardTitle className="text-base">{ticket.subject}</CardTitle>
                  <p className="text-xs text-muted-foreground">{formatDate(ticket.created_at)}</p>
                </div>
                <TicketStatusBadge status={ticket.status} />
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>{ticket.message}</p>
                {ticket.admin_reply ? (
                  <div className="rounded-md bg-secondary p-3">
                    <p className="text-xs font-semibold uppercase text-primary">Admin reply</p>
                    <p className="mt-1">{ticket.admin_reply}</p>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
