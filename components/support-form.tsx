"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createTicketAction } from "@/lib/actions/support";

export function SupportForm({ compact = false }: { compact?: boolean }) {
  const [pending, startTransition] = useTransition();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(async () => {
          const result = await createTicketAction(formData);
          if (result.error) toast.error(result.error);
          else {
            toast.success("Ticket submitted. We will reply in Support.");
            setSubject("");
            setMessage("");
          }
        });
      }}
    >
      <div className="space-y-1">
        <Label htmlFor="subject">Subject</Label>
        <Input
          id="subject"
          name="subject"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Payment not confirmed"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          name="message"
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={compact ? "min-h-[80px]" : undefined}
          placeholder="Tell us what happened. Include the listing title if you can."
        />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Submit ticket"}
      </Button>
    </form>
  );
}
