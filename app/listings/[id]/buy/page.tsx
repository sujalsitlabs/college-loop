import { notFound, redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { getListingById } from "@/lib/queries";
import { getSellerContactAction, startOrderAction } from "@/lib/actions/orders";
import { PaymentClient } from "@/components/payment-client";

export default async function BuyPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireProfile();
  const { id } = await params;
  const listing = await getListingById(id);
  if (!listing) notFound();
  if (listing.seller_id === profile.id) redirect(`/listings/${id}`);

  const started = await startOrderAction(id);
  if (started.error || !started.orderId) {
    redirect(`/listings/${id}`);
  }

  const contact = await getSellerContactAction(id);
  if (!contact?.upi_id) redirect(`/listings/${id}`);

  return (
    <PaymentClient
      listing={listing}
      contact={contact}
      orderId={started.orderId}
      buyerName={profile.full_name}
    />
  );
}
