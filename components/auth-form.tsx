"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2, KeyRound, Mail, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BRANCHES, YEARS } from "@/lib/constants";
import { forgotPasswordAction, resetPasswordAction, signInAction, signUpAction } from "@/lib/actions/auth";
import { validateUsn } from "@/lib/usn";

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(async () => {
          const result = await signInAction(formData);
          if (result?.error) toast.error(result.error);
        });
      }}
    >
      <input type="hidden" name="next" value={nextPath || "/choose-mode"} />
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required placeholder="usn@sit.ac.in" />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link href="/forgot-password" className="text-xs font-semibold text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
        <Input id="password" name="password" type="password" required />
      </div>

      <Button className="w-full font-semibold shadow-sm" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        New to College Loop?{" "}
        <Link href="/signup" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function SignUpForm() {
  const [pending, startTransition] = useTransition();
  const [branch, setBranch] = useState("");
  const [year, setYear] = useState("");
  const [usnHint, setUsnHint] = useState("");

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        formData.set("branch", branch);
        formData.set("year", year);
        const usn = validateUsn(String(formData.get("usn") ?? ""));
        if (!usn.ok) {
          toast.error(usn.error);
          return;
        }
        startTransition(async () => {
          const result = await signUpAction(formData);
          if (result?.error) toast.error(result.error);
        });
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="usn">SIT USN</Label>
        <Input
          id="usn"
          name="usn"
          required
          placeholder="1SI22CS012"
          onChange={(e) => {
            const result = validateUsn(e.target.value);
            setUsnHint(result.ok ? `Looks good: ${result.usn}` : result.error);
          }}
        />
        <p className="text-xs text-muted-foreground">{usnHint || "Format: 1SI/4SI + year + branch + roll (e.g. 1SI22ME059, 4SI26CS212)."}</p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="full_name">Full Name</Label>
        <Input id="full_name" name="full_name" required placeholder="John Doe" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required placeholder="name@domain.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" required placeholder="9876543210" />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Password (min 6 characters)</Label>
        <Input id="password" name="password" type="password" required minLength={6} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Branch</Label>
          <Select value={branch} onValueChange={setBranch}>
            <SelectTrigger>
              <SelectValue placeholder="Select branch" />
            </SelectTrigger>
            <SelectContent>
              {BRANCHES.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Year</Label>
          <Select value={year} onValueChange={setYear}>
            <SelectTrigger>
              <SelectValue placeholder="Select year" />
            </SelectTrigger>
            <SelectContent>
              {YEARS.map((item) => (
                <SelectItem key={item} value={item}>
                  Year {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button className="w-full font-semibold shadow-sm" disabled={pending}>
        {pending ? "Creating account…" : "Create student account"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [pending, startTransition] = useTransition();
  const [sentEmail, setSentEmail] = useState<string | null>(null);

  if (sentEmail) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-foreground">Reset Link Sent!</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            We sent a password reset link to <strong className="text-foreground">{sentEmail}</strong>.
          </p>
          <p className="text-xs text-muted-foreground">
            Please open your inbox, click the link, and enter your new password. (Check your spam/junk folder if you don&apos;t see it within 2 minutes).
          </p>
        </div>

        <div className="pt-2">
          <Button asChild variant="outline" className="w-full">
            <Link href="/login">Back to Sign In</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const email = String(formData.get("email") ?? "").trim();
        startTransition(async () => {
          const result = await forgotPasswordAction(formData);
          if (result?.error) {
            toast.error(result.error);
          } else {
            setSentEmail(email);
            toast.success("Password reset email sent!");
          }
        });
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="email">Registered Email Address</Label>
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="email"
            name="email"
            type="email"
            required
            placeholder="usn@sit.ac.in or personal email"
            className="pl-10"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Enter the email address tied to your SIT student account.
        </p>
      </div>

      <Button className="w-full font-semibold shadow-sm" disabled={pending}>
        {pending ? "Sending Reset Link…" : "Send Reset Link"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Remembered your password?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Back to Sign In
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const password = String(formData.get("password") ?? "");
        const confirm = String(formData.get("confirm_password") ?? "");

        if (password.length < 6) {
          toast.error("Password must be at least 6 characters long.");
          return;
        }
        if (password !== confirm) {
          toast.error("Passwords do not match.");
          return;
        }

        startTransition(async () => {
          const result = await resetPasswordAction(formData);
          if (result?.error) {
            toast.error(result.error);
          } else {
            toast.success("Password updated successfully!");
          }
        });
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="password">New Password</Label>
        <div className="relative">
          <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            placeholder="••••••••"
            className="pl-10"
          />
        </div>
        <p className="text-xs text-muted-foreground">Must be at least 6 characters long.</p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="confirm_password">Confirm New Password</Label>
        <div className="relative">
          <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="confirm_password"
            name="confirm_password"
            type="password"
            required
            minLength={6}
            placeholder="••••••••"
            className="pl-10"
          />
        </div>
      </div>

      <Button className="w-full font-semibold shadow-sm" disabled={pending}>
        {pending ? "Updating Password…" : "Update Password & Continue"}
      </Button>
    </form>
  );
}
