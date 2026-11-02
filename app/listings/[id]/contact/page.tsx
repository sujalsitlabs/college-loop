import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireProfile } from "@/lib/auth";
import { getListingById } from "@/lib/queries";
import { getSellerContactAction } from "@/lib/actions/orders";

export default async function ContactSellerPage({ params }: { params: Promise<{ id: string }> }) {
  await requireProfile();
  const { id } = await params;
  const listing = await getListingById(id);
  if (!listing) notFound();
  const contact = await getSellerContactAction(id);
  if (!contact) redirect(`/listings/${id}`);

  const whatsapp = `https://wa.me/91${contact.phone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(`Hi, I saw "${listing.title}" on College Loop.`)}`;
  const tel = `tel:+91${contact.phone.replace(/\D/g, "").slice(-10)}`;

  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader>
        <CardTitle>Contact seller</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <p>
          <strong>{contact.full_name}</strong>
        </p>
        <p>Hostel / stay: {contact.hostel_block || "Not shared"}</p>
        <p>Phone: {contact.phone}</p>
        <p>Email: {contact.email}</p>
        <div className="flex flex-wrap gap-2 pt-2">
          <Button asChild>
            <a href={whatsapp} target="_blank" rel="noreferrer">
              <MessageCircle /> WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={tel}>
              <Phone /> Call
            </a>
          </Button>
          <Button asChild variant="ghost">
            <Link href={`/listings/${id}/buy`}>Pay with UPI</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
