"use server";

import { revalidatePath } from "next/cache";
import { HOSTEL_BLOCKS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { isValidUpiId } from "@/lib/upi";
import { requireProfile } from "@/lib/auth";

export async function updateProfileAction(formData: FormData) {
  const profile = await requireProfile();
  const supabase = await createClient();

  const fullName = String(formData.get("full_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const branch = String(formData.get("branch") ?? "").trim();
  const year = String(formData.get("year") ?? "").trim();
  const hostelBlock = String(formData.get("hostel_block") ?? "").trim();
  const upiId = String(formData.get("upi_id") ?? "").trim();
  const accountHolder = String(formData.get("account_holder_name") ?? "").trim();

  if (!fullName) return { error: "Full name is required." };
  if (!/^[6-9]\d{9}$/.test(phone)) return { error: "Enter a valid 10-digit Indian mobile number." };
  if (!email) return { error: "Email is required." };

  if (hostelBlock && !HOSTEL_BLOCKS.includes(hostelBlock as (typeof HOSTEL_BLOCKS)[number])) {
    return { error: "Choose a valid hostel block or Day Scholar." };
  }
  if (upiId && !isValidUpiId(upiId)) {
    return { error: "Enter a valid UPI ID (example: name@oksbi or 9876543210@ybl)." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      phone,
      email,
      branch: branch || null,
      year: year || null,
      hostel_block: hostelBlock || null,
      upi_id: upiId || null,
      account_holder_name: accountHolder || null,
    })
    .eq("id", profile.id);

  if (error) return { error: error.message };
  revalidatePath("/profile");
  revalidatePath("/sell");
  return { success: true };
}

export async function requireSellerPayoutDetails() {
  const profile = await requireProfile();
  if (!profile.phone || !profile.email || !profile.hostel_block || !profile.upi_id) {
    return {
      ok: false as const,
      error: "Complete your seller profile first: phone, email, hostel block, and UPI ID are required.",
    };
  }
  if (!isValidUpiId(profile.upi_id)) {
    return { ok: false as const, error: "Your UPI ID looks invalid. Update it in Profile." };
  }
  return { ok: true as const, profile };
}
