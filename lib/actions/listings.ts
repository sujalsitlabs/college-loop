"use server";

import { revalidatePath } from "next/cache";
import { CONDITIONS, MAX_LISTING_IMAGES } from "@/lib/constants";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { requireSellerPayoutDetails } from "@/lib/actions/profile";

function parseListingForm(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categoryId = String(formData.get("category_id") ?? "").trim();
  const condition = String(formData.get("condition") ?? "").trim();
  const price = Number(formData.get("price"));
  const images = String(formData.get("images") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const errors: string[] = [];
  if (title.length < 4) errors.push("Title must be at least 4 characters.");
  if (description.length < 10) errors.push("Description must be at least 10 characters.");
  if (!categoryId) errors.push("Category is required.");
  if (!CONDITIONS.some((c) => c.value === condition)) errors.push("Choose a valid condition.");
  if (!Number.isFinite(price) || price < 0) errors.push("Enter a valid price.");
  if (images.length === 0) errors.push("Upload at least 1 image (up to 5).");
  if (images.length > MAX_LISTING_IMAGES) errors.push("Maximum 5 images.");

  return { title, description, categoryId, condition, price, images, errors };
}

export async function createListingAction(formData: FormData) {
  const payout = await requireSellerPayoutDetails();
  if (!payout.ok) return { error: payout.error };

  const parsed = parseListingForm(formData);
  if (parsed.errors.length) return { error: parsed.errors[0] };

  const supabase = await createClient();
  const { error } = await supabase.from("listings").insert({
    seller_id: payout.profile.id,
    category_id: parsed.categoryId,
    title: parsed.title,
    description: parsed.description,
    price: parsed.price,
    condition: parsed.condition,
    status: "pending",
    images: parsed.images,
  });

  if (error) return { error: error.message };
  revalidatePath("/sell");
  revalidatePath("/browse");
  return { success: true };
}

export async function updateListingAction(listingId: string, formData: FormData) {
  const payout = await requireSellerPayoutDetails();
  if (!payout.ok) return { error: payout.error };

  const parsed = parseListingForm(formData);
  if (parsed.errors.length) return { error: parsed.errors[0] };

  const supabase = await createClient();
  const { error } = await supabase
    .from("listings")
    .update({
      category_id: parsed.categoryId,
      title: parsed.title,
      description: parsed.description,
      price: parsed.price,
      condition: parsed.condition,
      status: "pending",
      rejection_reason: null,
      images: parsed.images,
    })
    .eq("id", listingId)
    .eq("seller_id", payout.profile.id);

  if (error) return { error: error.message };
  revalidatePath("/sell");
  revalidatePath(`/listings/${listingId}`);
  return { success: true };
}

export async function deleteListingAction(listingId: string) {
  const profile = await requireProfile();
  const supabase = await createClient();
  const { error } = await supabase.from("listings").delete().eq("id", listingId).eq("seller_id", profile.id);
  if (error) return { error: error.message };
  revalidatePath("/sell");
  return { success: true };
}

export async function toggleWishlistAction(listingId: string) {
  const profile = await requireProfile();
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("wishlists")
    .select("listing_id")
    .eq("user_id", profile.id)
    .eq("listing_id", listingId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase.from("wishlists").delete().eq("user_id", profile.id).eq("listing_id", listingId);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("wishlists").insert({ user_id: profile.id, listing_id: listingId });
    if (error) return { error: error.message };
  }

  revalidatePath("/wishlist");
  revalidatePath(`/listings/${listingId}`);
  revalidatePath("/browse");
  return { success: true, wishlisted: !existing };
}
