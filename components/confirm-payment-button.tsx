"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { confirmPaymentAction } from "@/lib/actions/orders";

export function ConfirmPaymentButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          const result = await confirmPaymentAction(orderId);
          if (result.error) toast.error(result.error);
          else {
            toast.success("Payment received. Listing marked as sold.");
            router.refresh();
          }
        });
      }}
    >
      {pending ? "Confirming…" : "Payment received"}
    </Button>
  );
}
