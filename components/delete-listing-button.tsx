"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteListingAction } from "@/lib/actions/listings";

export function DeleteListingButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      size="sm"
      variant="destructive"
      disabled={pending}
      onClick={() => {
        if (!confirm("Delete this listing?")) return;
        startTransition(async () => {
          const result = await deleteListingAction(listingId);
          if (result.error) toast.error(result.error);
          else {
            toast.success("Listing deleted");
            router.refresh();
          }
        });
      }}
    >
      Delete
    </Button>
  );
}
