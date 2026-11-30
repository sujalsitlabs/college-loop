"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { validateUsn } from "@/lib/usn";

export async function signUpAction(formData: FormData) {
  const usnResult = validateUsn(String(formData.get("usn") ?? ""));
  if (!usnResult.ok) return { error: usnResult.error };

  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const phone = String(formData.get("phone") ?? "").trim();
  const branch = String(formData.get("branch") ?? "").trim();
  const year = String(formData.get("year") ?? "").trim();

  if (!fullName) return { error: "Full name is required." };
  if (!email) return { error: "Email is required." };
  if (password.length < 6) return { error: "Password must be at least 6 characters." };
  if (!/^[6-9]\d{9}$/.test(phone)) return { error: "Enter a valid 10-digit Indian mobile number." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        usn: usnResult.usn,
        full_name: fullName,
        phone,
        email,
        branch,
        year,
      },
    },
  });

  if (error) return { error: error.message };
  redirect("/choose-mode");
}

export async function signInAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/choose-mode");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };

  redirect(next.startsWith("/") ? next : "/choose-mode");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/");
  redirect("/");
}

export async function setPreferredMode(mode: "buy" | "sell") {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("profiles").update({ preferred_mode: mode }).eq("id", user.id);
  if (error) return { error: error.message };

  revalidatePath("/");
  redirect(mode === "sell" ? "/sell" : "/browse");
}

export async function forgotPasswordAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) return { error: "Please enter your registered email address." };

  const headerList = await headers();
  const origin =
    headerList.get("origin") ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://college-loop-eight.vercel.app";

  const redirectTo = `${origin}/auth/callback?next=/reset-password`;

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo,
  });

  if (error) {
    return { error: error.message };
  }

  return {
    success: true,
    message: "A password reset link has been sent to your email. Check your inbox and click the link to continue.",
  };
}

export async function resetPasswordAction(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirm_password") ?? "");

  if (!password || password.length < 6) {
    return { error: "New password must be at least 6 characters long." };
  }
  if (password !== confirmPassword) {
    return { error: "Passwords do not match. Please re-enter both passwords." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  redirect("/choose-mode");
}
