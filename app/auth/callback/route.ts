import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") ?? "/choose-mode";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Successfully authenticated via email link
      const redirectUrl = new URL(next, requestUrl.origin);
      return NextResponse.redirect(redirectUrl);
    }
  }

  // If code exchange failed or expired
  const loginUrl = new URL("/login", requestUrl.origin);
  loginUrl.searchParams.set("error", "The password reset or confirmation link is invalid or has expired.");
  return NextResponse.redirect(loginUrl);
}
