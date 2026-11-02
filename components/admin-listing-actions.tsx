"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { approveListingAction, rejectListingAction } from "@/lib/actions/admin";
import type { ListingStatus } from "@/lib/types";

export function AdminListingActions({ listingId, status }: { listingId: string; status: ListingStatus }) {
  const [pending, startTransition] = useTransition();
  if (status === "sold") return null;

  return (
    <div className="flex flex-col gap-2">
      {status !== "available" ? (
        <Button
          size="sm"
          disabled={pending}
          onClick={() => {
            startTransition(async () => {
              const result = await approveListingAction(listingId);
              if (result.error) toast.error(result.error);
              else toast.success("Listing approved");
            });
          }}
        >
          Approve
        </Button>
      ) : null}
      {status !== "rejected" ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            startTransition(async () => {
              const result = await rejectListingAction(listingId, formData);
              if (result.error) toast.error(result.error);
              else toast.success("Listing rejected");
            });
          }}
        >
          <input
            name="rejection_reason"
            placeholder="Rejection reason"
            className="mb-1 w-full rounded-md border px-2 py-1 text-xs"
          />
          <Button size="sm" variant="destructive" type="submit" disabled={pending}>
            Reject
          </Button>
        </form>
      ) : null}
    </div>
  );
}
