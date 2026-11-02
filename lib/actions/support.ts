"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function createTicketAction(formData: FormData) {
  const profile = await requireProfile();
  const subject = String(formData.get("subject") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  if (subject.length < 4) return { error: "Subject is required." };
  if (message.length < 10) return { error: "Please describe the issue in a bit more detail." };

  const supabase = await createClient();
  const { error } = await supabase.from("support_tickets").insert({
    user_id: profile.id,
    subject,
    message,
    status: "open",
  });
  if (error) return { error: error.message };
  revalidatePath("/support");
  revalidatePath("/admin/support");
  return { success: true };
}

export async function replyTicketAction(ticketId: string, formData: FormData) {
  await requireAdmin();
  const reply = String(formData.get("admin_reply") ?? "").trim();
  const markResolved = String(formData.get("mark_resolved") ?? "") === "on";
  if (!reply) return { error: "Reply cannot be empty." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("support_tickets")
    .update({
      admin_reply: reply,
      status: markResolved ? "resolved" : "replied",
      resolved_at: markResolved ? new Date().toISOString() : null,
    })
    .eq("id", ticketId);

  if (error) return { error: error.message };
  revalidatePath("/admin/support");
  revalidatePath("/support");
  return { success: true };
}

export async function resolveTicketAction(ticketId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("support_tickets")
    .update({ status: "resolved", resolved_at: new Date().toISOString() })
    .eq("id", ticketId);
  if (error) return { error: error.message };
  revalidatePath("/admin/support");
  return { success: true };
}
