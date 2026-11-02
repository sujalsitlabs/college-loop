"use client";

import { useTransition } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toggleWishlistAction } from "@/lib/actions/listings";

export function WishlistButton({ listingId, active }: { listingId: string; active: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant={active ? "default" : "outline"}
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          const result = await toggleWishlistAction(listingId);
          if (result.error) toast.error(result.error);
          else toast.success(result.wishlisted ? "Added to wishlist" : "Removed from wishlist");
        });
      }}
    >
      <Heart className={active ? "fill-current" : ""} />
      {active ? "Wishlisted" : "Wishlist"}
    </Button>
  );
}
