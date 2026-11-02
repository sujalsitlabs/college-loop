"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BRANCHES, YEARS } from "@/lib/constants";
import { signInAction, signUpAction } from "@/lib/actions/auth";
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
      <div className="space-y-1">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required placeholder="usn@sit.ac.in" />
      </div>
      <div className="space-y-1">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required />
      </div>
      <Button className="w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        New to College Loop?{" "}
        <Link href="/signup" className="text-primary hover:underline">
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
      <div className="space-y-1">
        <Label htmlFor="usn">USN</Label>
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
        <p className="text-xs text-muted-foreground">{usnHint || "SIT format: 1SI/4SI + year + branch + roll. Example 1SI22ME059."}</p>
      </div>
      <div className="space-y-1">
        <Label htmlFor="full_name">Full name</Label>
        <Input id="full_name" name="full_name" required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required />
        </div>
        <div className="space-y-1">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" required placeholder="9876543210" />
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required minLength={6} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <Label>Branch (optional)</Label>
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
        <div className="space-y-1">
          <Label>Year (optional)</Label>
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
      <Button className="w-full" disabled={pending}>
        {pending ? "Creating account…" : "Create student account"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link href="/login" className="text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
