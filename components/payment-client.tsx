"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UpiQr } from "@/components/qr-code";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { markPaidAction } from "@/lib/actions/orders";
import { buildUpiUri } from "@/lib/upi";
import { formatINR } from "@/lib/utils";
import type { ListingWithRelations, SellerContact } from "@/lib/types";

export function PaymentClient({
  listing,
  contact,
  orderId,
  buyerName,
}: {
  listing: ListingWithRelations;
  contact: SellerContact;
  orderId: string;
  buyerName: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);
  const upiUri = buildUpiUri({
    pa: contact.upi_id!,
    pn: contact.account_holder_name || contact.full_name,
    am: listing.price,
    tn: `College Loop ${listing.title}`.slice(0, 50),
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Pay the seller directly</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div>
            <p className="text-lg font-semibold">{listing.title}</p>
            <p className="text-2xl font-semibold text-primary">{formatINR(listing.price)}</p>
          </div>
          <div className="space-y-1.5 rounded-lg bg-muted p-3">
            <p>
              <strong>{contact.full_name}</strong>
              {contact.account_holder_name ? ` · A/c: ${contact.account_holder_name}` : ""}
            </p>
            <p>Hostel / stay: {contact.hostel_block || "Not shared"}</p>
            <p>
              UPI ID: <strong>{contact.upi_id}</strong>{" "}
              <button
                type="button"
                className="text-primary underline"
                onClick={async () => {
                  await navigator.clipboard.writeText(contact.upi_id ?? "");
                  setCopied(true);
                }}
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </p>
            <p className="text-xs text-muted-foreground pt-1">
              Phone &amp; email are kept private to Admin. Use Live Chat to coordinate pickup.
            </p>
          </div>
          <p className="text-muted-foreground">
            Hi {buyerName}, scan the QR or open your UPI app. College Loop never holds money.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>UPI QR</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <UpiQr value={upiUri} />
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild variant="outline">
              <a href={upiUri}>Pay with GPay</a>
            </Button>
            <Button asChild variant="outline">
              <a href={upiUri}>Pay with PhonePe</a>
            </Button>
            <Button asChild variant="outline">
              <a href={upiUri}>Pay with Paytm</a>
            </Button>
          </div>
          <Button
            className="w-full"
            disabled={pending}
            onClick={() => {
              startTransition(async () => {
                const result = await markPaidAction(orderId);
                if (result.error) toast.error(result.error);
                else {
                  toast.success("Marked as paid. Waiting for the seller to confirm.");
                  router.push(`/orders/${orderId}`);
                }
              });
            }}
          >
            {pending ? "Saving…" : "I have paid"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
