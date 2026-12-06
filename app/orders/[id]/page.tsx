import Link from "next/link";
import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { OrderStatusBadge } from "@/components/status-badge";
import { ConfirmPaymentButton } from "@/components/confirm-payment-button";
import { ChatWithSellerButton } from "@/components/chat-with-seller-button";
import { formatINR } from "@/lib/utils";
import type { Order } from "@/lib/types";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireProfile();
  const { id } = await params;
  const supabase = await createClient();
  const { data: order } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
  if (!order) notFound();
  const typed = order as Order;
  if (typed.buyer_id !== profile.id && typed.seller_id !== profile.id && profile.role !== "admin") notFound();

  const { data: listing } = await supabase.from("listings").select("*").eq("id", typed.listing_id).maybeSingle();
  const isSeller = typed.seller_id === profile.id;
  const isBuyer = typed.buyer_id === profile.id;

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <OrderStatusBadge status={typed.status} />
      <h1 className="text-2xl font-semibold">{listing?.title ?? "Order"}</h1>
      <p className="text-xl font-semibold text-primary">{formatINR(typed.amount)}</p>
      <p className="text-sm text-muted-foreground">
        {isBuyer ? "You are the buyer." : null}
        {isSeller ? "You are the seller." : null}
      </p>
      {typed.status === "completed" ? (
        <div className="rounded-xl border bg-emerald-50 p-4 text-sm text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          Payment confirmed. This item is marked sold and saved in order history for both of you.
        </div>
      ) : null}
      {isSeller && typed.status === "awaiting_confirmation" ? <ConfirmPaymentButton orderId={typed.id} /> : null}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        {(isBuyer || isSeller) && (
          <ChatWithSellerButton
            listingId={typed.listing_id}
            buyerId={typed.buyer_id}
            label={isBuyer ? "Chat with Seller" : "Chat with Buyer"}
            size="sm"
          />
        )}
        {isBuyer && typed.status === "awaiting_payment" ? (
          <Link href={`/listings/${typed.listing_id}/buy`} className="text-sm text-primary underline">
            Continue to payment
          </Link>
        ) : null}
      </div>
      <p>
        <Link href="/orders" className="text-sm text-primary underline">
          Back to orders
        </Link>
      </p>
    </div>
  );
}
