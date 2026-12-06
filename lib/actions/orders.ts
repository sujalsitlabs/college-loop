"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { SellerContact } from "@/lib/types";

export async function getSellerContactAction(listingId: string): Promise<SellerContact | null> {
  const profile = await requireProfile();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_seller_contact", { p_listing_id: listingId });
  if (error) return null;
  const row = (Array.isArray(data) ? data[0] : data) as SellerContact | null;
  if (!row) return null;

  // Phone and email are strictly restricted to Admin only
  if (profile.role !== "admin") {
    return {
      ...row,
      phone: null,
      email: null,
    };
  }
  return row;
}

export async function startOrderAction(listingId: string) {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .select("*")
    .eq("id", listingId)
    .maybeSingle();

  if (listingError || !listing) return { error: "Listing not found." };
  if (listing.status !== "available") return { error: "This item is not available." };
  if (listing.seller_id === profile.id) return { error: "You cannot buy your own listing." };

  const { data: existing } = await supabase
    .from("orders")
    .select("*")
    .eq("listing_id", listingId)
    .eq("buyer_id", profile.id)
    .maybeSingle();

  if (existing) return { orderId: existing.id as string };

  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      listing_id: listingId,
      buyer_id: profile.id,
      seller_id: listing.seller_id,
      amount: listing.price,
      status: "awaiting_payment",
    })
    .select("id")
    .single();

  if (error) return { error: error.message };
  revalidatePath("/orders");
  return { orderId: order.id as string };
}

export async function markPaidAction(orderId: string) {
  await requireProfile();
  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_order_paid", { p_order_id: orderId });
  if (error) return { error: error.message };
  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  return { success: true };
}

export async function confirmPaymentAction(orderId: string) {
  await requireProfile();
  const supabase = await createClient();
  const { error } = await supabase.rpc("confirm_order_payment", { p_order_id: orderId });
  if (error) return { error: error.message };
  revalidatePath("/orders");
  revalidatePath("/sell");
  revalidatePath("/");
  return { success: true };
}
