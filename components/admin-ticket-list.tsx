"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { TicketStatusBadge } from "@/components/status-badge";
import { replyTicketAction, resolveTicketAction } from "@/lib/actions/support";
import { formatDate } from "@/lib/utils";
import type { PublicProfile, SupportTicket } from "@/lib/types";

export function AdminTicketList({
  tickets,
}: {
  tickets: (SupportTicket & { user?: PublicProfile | null })[];
}) {
  const [pending, startTransition] = useTransition();

  if (tickets.length === 0) {
    return <p className="text-sm text-muted-foreground">No support tickets yet.</p>;
  }

  return (
    <div className="space-y-4">
      {tickets.map((ticket) => (
        <div key={ticket.id} className="space-y-3 rounded-xl border p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium">{ticket.subject}</p>
              <p className="text-xs text-muted-foreground">
                {ticket.user?.full_name} · {ticket.user?.usn} · {formatDate(ticket.created_at)}
              </p>
            </div>
            <TicketStatusBadge status={ticket.status} />
          </div>
          <p className="text-sm">{ticket.message}</p>
          {ticket.admin_reply ? (
            <p className="rounded-md bg-secondary p-3 text-sm">Previous reply: {ticket.admin_reply}</p>
          ) : null}
          <form
            className="space-y-2"
            onSubmit={(event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              startTransition(async () => {
                const result = await replyTicketAction(ticket.id, formData);
                if (result.error) toast.error(result.error);
                else toast.success("Reply sent");
              });
            }}
          >
            <Textarea name="admin_reply" placeholder="Reply to the student" required className="min-h-[80px]" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="mark_resolved" /> Mark resolved
            </label>
            <div className="flex gap-2">
              <Button size="sm" disabled={pending}>
                Send reply
              </Button>
              {ticket.status !== "resolved" ? (
                <Button
                  size="sm"
                  type="button"
                  variant="outline"
                  disabled={pending}
                  onClick={() => {
                    startTransition(async () => {
                      const result = await resolveTicketAction(ticket.id);
                      if (result.error) toast.error(result.error);
                      else toast.success("Resolved");
                    });
                  }}
                >
                  Resolve
                </Button>
              ) : null}
            </div>
          </form>
        </div>
      ))}
    </div>
  );
}
