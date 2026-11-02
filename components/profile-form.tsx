"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BRANCHES, HOSTEL_BLOCKS, YEARS } from "@/lib/constants";
import { updateProfileAction } from "@/lib/actions/profile";
import type { Profile } from "@/lib/types";

export function ProfileForm({ profile }: { profile: Profile }) {
  const [pending, startTransition] = useTransition();
  const [hostel, setHostel] = useState(profile.hostel_block ?? "");
  const [branch, setBranch] = useState(profile.branch ?? "");
  const [year, setYear] = useState(profile.year ?? "");

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        formData.set("hostel_block", hostel);
        formData.set("branch", branch);
        formData.set("year", year);
        startTransition(async () => {
          const result = await updateProfileAction(formData);
          if (result.error) toast.error(result.error);
          else toast.success("Profile saved");
        });
      }}
    >
      <div className="space-y-1">
        <Label>USN</Label>
        <Input value={profile.usn} disabled />
      </div>
      <div className="space-y-1">
        <Label htmlFor="full_name">Full name</Label>
        <Input id="full_name" name="full_name" required defaultValue={profile.full_name} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" required defaultValue={profile.phone} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required defaultValue={profile.email} />
        </div>
      </div>
      <div className="space-y-1">
        <Label>Hostel block</Label>
        <Select value={hostel} onValueChange={setHostel}>
          <SelectTrigger>
            <SelectValue placeholder="Select block or Day Scholar" />
          </SelectTrigger>
          <SelectContent>
            {HOSTEL_BLOCKS.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="upi_id">UPI ID</Label>
        <Input id="upi_id" name="upi_id" placeholder="name@oksbi or 9876543210@ybl" defaultValue={profile.upi_id ?? ""} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="account_holder_name">Account holder name (optional)</Label>
        <Input id="account_holder_name" name="account_holder_name" defaultValue={profile.account_holder_name ?? ""} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <Label>Branch</Label>
          <Select value={branch} onValueChange={setBranch}>
            <SelectTrigger>
              <SelectValue placeholder="Optional" />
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
          <Label>Year</Label>
          <Select value={year} onValueChange={setYear}>
            <SelectTrigger>
              <SelectValue placeholder="Optional" />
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
      <Button disabled={pending}>{pending ? "Saving…" : "Save profile"}</Button>
    </form>
  );
}
