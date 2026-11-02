"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function approveListingAction(listingId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("listings")
    .update({ status: "available", rejection_reason: null })
    .eq("id", listingId);
  if (error) return { error: error.message };
  revalidatePath("/admin");
  revalidatePath("/browse");
  revalidatePath("/");
  return { success: true };
}

export async function rejectListingAction(listingId: string, formData: FormData) {
  await requireAdmin();
  const reason = String(formData.get("rejection_reason") ?? "").trim() || "Does not meet marketplace guidelines.";
  const supabase = await createClient();
  const { error } = await supabase
    .from("listings")
    .update({ status: "rejected", rejection_reason: reason })
    .eq("id", listingId);
  if (error) return { error: error.message };
  revalidatePath("/admin");
  revalidatePath("/sell");
  return { success: true };
}

export async function upsertCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-");
  const icon = String(formData.get("icon") ?? "").trim();
  if (!name || !slug) return { error: "Name and slug are required." };

  const supabase = await createClient();
  const payload = { name, slug, icon: icon || null };
  const { error } = id
    ? await supabase.from("categories").update(payload).eq("id", id)
    : await supabase.from("categories").insert(payload);

  if (error) return { error: error.message };
  revalidatePath("/admin/categories");
  revalidatePath("/browse");
  return { success: true };
}

export async function deleteCategoryAction(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function setUserRoleAction(userId: string, role: "student" | "admin") {
  const admin = await requireAdmin();
  if (admin.id === userId) return { error: "You cannot change your own role." };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);
  if (error) return { error: error.message };
  revalidatePath("/admin/users");
  return { success: true };
}

const DEMO_LISTINGS = [
  {
    slug: "textbooks",
    title: "Engineering Mathematics-III (SIT notes + textbook)",
    description: "Well-kept VTU textbook with solved examples and class notes from 5th sem.",
    price: 280,
    condition: "good",
  },
  {
    slug: "electronics",
    title: "Used Dell Inspiron laptop (8GB / 256GB)",
    description: "Perfect for lab submissions. Charger included. Battery lasts about 4 hours.",
    price: 18500,
    condition: "good",
  },
  {
    slug: "furniture",
    title: "Study table + folding chair",
    description: "Hostel pickup only. Solid wood table, lightly used for one semester.",
    price: 1200,
    condition: "fair",
  },
  {
    slug: "clothing",
    title: "SIT college blazer — size 40",
    description: "Worn twice for fest. Dry cleaned and ready to wear.",
    price: 700,
    condition: "like_new",
  },
  {
    slug: "lab-equipment",
    title: "Analog electronics lab kit",
    description: "Breadboard, jumper wires, and a few ICs. Used for EC/TE labs.",
    price: 450,
    condition: "good",
  },
  {
    slug: "sports",
    title: "Yonex badminton racket + shuttle pack",
    description: "Good tension. Grip replaced last month. Meet near the indoor stadium.",
    price: 900,
    condition: "good",
  },
  {
    slug: "miscellaneous",
    title: "Scientific calculator (Casio fx-991ES)",
    description: "Allowed in most SIT internals. Works perfectly.",
    price: 350,
    condition: "like_new",
  },
];

export async function seedDemoListingsAction() {
  const admin = await requireAdmin();
  const supabase = await createClient();
  const { data: categories } = await supabase.from("categories").select("*");
  const bySlug = new Map((categories ?? []).map((c) => [c.slug, c.id]));

  const rows = DEMO_LISTINGS.map((item) => ({
    seller_id: admin.id,
    category_id: bySlug.get(item.slug),
    title: item.title,
    description: item.description,
    price: item.price,
    condition: item.condition,
    status: "available",
    images: [] as string[],
  })).filter((row) => row.category_id);

  rows.push({
    seller_id: admin.id,
    category_id: bySlug.get("textbooks"),
    title: "Data Structures using C — recently sold demo",
    description: "Demo sold listing so the homepage Recently Sold section is not empty.",
    price: 200,
    condition: "good",
    status: "sold",
    images: [],
  });

  const { error } = await supabase.from("listings").insert(rows.filter((r) => r.category_id));
  if (error) return { error: error.message };
  revalidatePath("/");
  revalidatePath("/admin");
  return { success: true };
}
