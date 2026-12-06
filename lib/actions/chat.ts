"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ChatMessage, MessageType } from "@/lib/types";
import { formatINR } from "@/lib/utils";

function formatChatError(message: string) {
  if (message.includes("conversations") || message.includes("messages") || message.includes("schema cache")) {
    return "Live chat tables are not set up in Supabase yet. Run supabase/chat_migration.sql in Supabase SQL Editor.";
  }
  return message;
}

export async function startOrOpenConversationAction(listingId: string) {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .select("id, seller_id, title, status")
    .eq("id", listingId)
    .maybeSingle();

  if (listingError || !listing) return { error: "Listing not found." };
  if (listing.seller_id === profile.id) {
    return { error: "You are the seller of this item. Open Messages to view buyer chats." };
  }

  const { data: existing, error: existingError } = await supabase
    .from("conversations")
    .select("id")
    .eq("listing_id", listingId)
    .eq("buyer_id", profile.id)
    .maybeSingle();

  if (existingError) return { error: formatChatError(existingError.message) };
  if (existing) return { conversationId: existing.id as string };

  const { data: created, error: createError } = await supabase
    .from("conversations")
    .insert({
      listing_id: listingId,
      buyer_id: profile.id,
      seller_id: listing.seller_id,
    })
    .select("id")
    .single();

  if (createError) return { error: formatChatError(createError.message) };
  revalidatePath("/messages");
  return { conversationId: created.id as string };
}

export async function startOrOpenOrderConversationAction(listingId: string, buyerId: string) {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .select("id, seller_id")
    .eq("id", listingId)
    .maybeSingle();

  if (listingError || !listing) return { error: "Listing not found." };
  if (profile.id !== buyerId && profile.id !== listing.seller_id) {
    return { error: "Only the buyer or seller can open this chat." };
  }

  const { data: existing, error: existingError } = await supabase
    .from("conversations")
    .select("id")
    .eq("listing_id", listingId)
    .eq("buyer_id", buyerId)
    .maybeSingle();

  if (existingError) return { error: formatChatError(existingError.message) };
  if (existing) return { conversationId: existing.id as string };

  const { data: created, error: createError } = await supabase
    .from("conversations")
    .insert({
      listing_id: listingId,
      buyer_id: buyerId,
      seller_id: listing.seller_id,
    })
    .select("id")
    .single();

  if (createError) return { error: formatChatError(createError.message) };
  revalidatePath("/messages");
  return { conversationId: created.id as string };
}

export async function sendMessageAction(input: {
  conversationId: string;
  body: string;
  messageType?: MessageType;
  offerAmount?: number;
  pickupLandmark?: string;
}) {
  const profile = await requireProfile();
  const supabase = await createClient();

  const trimmed = input.body.trim();
  if (!trimmed) return { error: "Message cannot be empty." };
  if (trimmed.length > 1500) return { error: "Message is too long (max 1500 characters)." };

  const { data: conv, error: convError } = await supabase
    .from("conversations")
    .select("id, buyer_id, seller_id")
    .eq("id", input.conversationId)
    .maybeSingle();

  if (convError) return { error: formatChatError(convError.message) };
  if (!conv) return { error: "Conversation not found." };
  if (conv.buyer_id !== profile.id && conv.seller_id !== profile.id) {
    return { error: "You are not part of this conversation." };
  }

  const { data: message, error: insertError } = await supabase
    .from("messages")
    .insert({
      conversation_id: input.conversationId,
      sender_id: profile.id,
      body: trimmed,
      message_type: input.messageType ?? "text",
      offer_amount: input.offerAmount ?? null,
      pickup_landmark: input.pickupLandmark ?? null,
    })
    .select("*")
    .single();

  if (insertError) return { error: formatChatError(insertError.message) };

  revalidatePath("/messages");
  revalidatePath(`/messages/${input.conversationId}`);
  return { message: message as ChatMessage };
}

export async function sendOfferInChatAction(input: {
  listingId: string;
  offerAmount: number;
  pickupLandmark: string;
  note?: string;
}) {
  const profile = await requireProfile();
  const supabase = await createClient();

  if (!Number.isFinite(input.offerAmount) || input.offerAmount <= 0) {
    return { error: "Enter a valid offer amount." };
  }

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .select("id, title, price, seller_id")
    .eq("id", input.listingId)
    .maybeSingle();

  if (listingError || !listing) return { error: "Listing not found." };
  if (listing.seller_id === profile.id) {
    return { error: "You cannot make an offer on your own listing." };
  }

  const convResult = await startOrOpenConversationAction(input.listingId);
  if (convResult.error || !convResult.conversationId) {
    return { error: convResult.error ?? "Unable to start chat." };
  }

  const customNote = input.note?.trim();
  const body = customNote
    ? `Offered ${formatINR(input.offerAmount)} for "${listing.title}" (Meet at ${input.pickupLandmark}). Note: ${customNote}`
    : `Hi! I'd like to offer ${formatINR(input.offerAmount)} for "${listing.title}" and can meet at ${input.pickupLandmark} on SIT campus.`;

  const msgResult = await sendMessageAction({
    conversationId: convResult.conversationId,
    body,
    messageType: "offer",
    offerAmount: input.offerAmount,
    pickupLandmark: input.pickupLandmark,
  });

  if (msgResult.error) return { error: msgResult.error };
  return { conversationId: convResult.conversationId };
}

export async function markConversationReadAction(conversationId: string) {
  const profile = await requireProfile();
  const supabase = await createClient();

  await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("conversation_id", conversationId)
    .neq("sender_id", profile.id)
    .is("read_at", null);

  revalidatePath("/messages");
}
