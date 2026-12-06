import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Phone, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChatWithSellerButton } from "@/components/chat-with-seller-button";
import { requireProfile } from "@/lib/auth";
import { getListingById } from "@/lib/queries";
import { getSellerContactAction } from "@/lib/actions/orders";

export default async function ContactSellerPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireProfile();
  const { id } = await params;
  const listing = await getListingById(id);
  if (!listing) notFound();
  const contact = await getSellerContactAction(id);
  if (!contact) redirect(`/listings/${id}`);

  const tel = `tel:+91${contact.phone.replace(/\D/g, "").slice(-10)}`;

  return (
    <Card className="mx-auto max-w-lg rounded-2xl shadow-sm">
      <CardHeader>
        <CardTitle>Seller Contact &amp; Live Chat</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="rounded-xl border border-border/70 bg-muted/30 p-4 space-y-1.5">
          <p className="text-base font-bold text-foreground">{contact.full_name}</p>
          <p className="text-muted-foreground">Hostel / stay: {contact.hostel_block || "Not shared"}</p>
          <p className="text-muted-foreground">Phone: {contact.phone}</p>
          <p className="text-muted-foreground">Email: {contact.email}</p>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {profile.id !== listing.seller_id && (
            <ChatWithSellerButton
              listingId={id}
              label="Chat Live in App"
              variant="default"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
            />
          )}
          <Button asChild variant="outline" className="rounded-xl gap-1.5">
            <a href={tel}>
              <Phone className="h-4 w-4" /> Call Seller
            </a>
          </Button>
          <Button asChild variant="ghost" className="rounded-xl gap-1.5">
            <Link href={`/listings/${id}/buy`}>
              <ShoppingBag className="h-4 w-4" /> Pay with UPI
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
