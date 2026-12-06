import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { OrderStatusBadge } from "@/components/status-badge";
import { ConfirmPaymentButton } from "@/components/confirm-payment-button";
import { ChatWithSellerButton } from "@/components/chat-with-seller-button";
import { requireProfile } from "@/lib/auth";
import { getOrdersForUser } from "@/lib/queries";
import { formatINR } from "@/lib/utils";

export default async function OrdersPage() {
  const profile = await requireProfile();
  const orders = await getOrdersForUser(profile.id);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Order history</h1>
      {orders.length === 0 ? (
        <EmptyState title="No orders yet" description="Buy Now starts a UPI order with the seller." actionHref="/browse" actionLabel="Browse" />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const role = order.buyer_id === profile.id ? "Buying" : "Selling";
            return (
              <div key={order.id} className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs uppercase text-muted-foreground">{role}</p>
                  <Link href={`/orders/${order.id}`} className="font-medium hover:underline">
                    {order.listing?.title ?? "Listing"}
                  </Link>
                  <p className="text-sm text-muted-foreground">{formatINR(order.amount)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <OrderStatusBadge status={order.status} />
                  <ChatWithSellerButton
                    listingId={order.listing_id}
                    buyerId={order.buyer_id}
                    label={role === "Buying" ? "Chat with Seller" : "Chat with Buyer"}
                    size="sm"
                  />
                  {order.seller_id === profile.id && order.status === "awaiting_confirmation" ? (
                    <ConfirmPaymentButton orderId={order.id} />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
