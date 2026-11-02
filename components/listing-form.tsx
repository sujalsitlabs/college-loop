"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImageUploader } from "@/components/image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CONDITIONS } from "@/lib/constants";
import { createListingAction, updateListingAction } from "@/lib/actions/listings";
import type { Category, Listing, Profile } from "@/lib/types";

export function ListingForm({
  profile,
  categories,
  listing,
}: {
  profile: Profile;
  categories: Category[];
  listing?: Listing;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [images, setImages] = useState<string[]>(listing?.images ?? []);
  const [categoryId, setCategoryId] = useState(listing?.category_id ?? "");
  const [condition, setCondition] = useState<string>(listing?.condition ?? "good");

  const sellerReady = Boolean(profile.phone && profile.email && profile.hostel_block && profile.upi_id);

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!sellerReady) {
          toast.error("Complete seller details in Profile before listing.");
          router.push("/profile");
          return;
        }
        const formData = new FormData(event.currentTarget);
        formData.set("images", images.join(","));
        formData.set("category_id", categoryId);
        formData.set("condition", condition);
        startTransition(async () => {
          const result = listing
            ? await updateListingAction(listing.id, formData)
            : await createListingAction(formData);
          if (result.error) toast.error(result.error);
          else {
            toast.success("Listing submitted for admin approval.");
            router.push("/sell");
            router.refresh();
          }
        });
      }}
    >
      {!sellerReady ? (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          Phone, email, hostel block, and UPI ID are required before you can list an item.{" "}
          <button type="button" className="underline" onClick={() => router.push("/profile")}>
            Complete profile
          </button>
        </div>
      ) : null}

      <div className="space-y-1">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" required defaultValue={listing?.title} placeholder="Casio calculator, barely used" />
      </div>
      <div className="space-y-1">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          required
          defaultValue={listing?.description}
          placeholder="Condition, pickup point (hostel / college), any defects."
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1">
          <Label>Category</Label>
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger>
              <SelectValue placeholder="Choose category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label>Condition</Label>
          <Select value={condition} onValueChange={setCondition}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CONDITIONS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="price">Price (INR)</Label>
          <Input id="price" name="price" type="number" min="0" required defaultValue={listing?.price ?? ""} />
        </div>
      </div>
      <div className="space-y-1">
        <Label>Photos (1–5)</Label>
        <ImageUploader userId={profile.id} value={images} onChange={setImages} />
      </div>
      <Button type="submit" disabled={pending || !sellerReady}>
        {pending ? "Saving…" : listing ? "Save and send for approval" : "Submit for approval"}
      </Button>
    </form>
  );
}
