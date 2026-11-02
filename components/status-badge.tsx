import { Badge } from "@/components/ui/badge";
import type { ListingStatus, OrderStatus, TicketStatus } from "@/lib/types";

const listingMap: Record<ListingStatus, { label: string; variant: "warning" | "success" | "secondary" | "destructive" }> = {
  pending: { label: "Pending approval", variant: "warning" },
  available: { label: "Available", variant: "success" },
  sold: { label: "Sold", variant: "secondary" },
  rejected: { label: "Rejected", variant: "destructive" },
};

const orderMap: Record<OrderStatus, { label: string; variant: "warning" | "success" | "secondary" | "destructive" }> = {
  awaiting_payment: { label: "Awaiting payment", variant: "warning" },
  awaiting_confirmation: { label: "Awaiting seller", variant: "warning" },
  completed: { label: "Completed", variant: "success" },
  cancelled: { label: "Cancelled", variant: "secondary" },
};

const ticketMap: Record<TicketStatus, { label: string; variant: "warning" | "success" | "secondary" }> = {
  open: { label: "Open", variant: "warning" },
  replied: { label: "Replied", variant: "secondary" },
  resolved: { label: "Resolved", variant: "success" },
};

export function ListingStatusBadge({ status }: { status: ListingStatus }) {
  const item = listingMap[status];
  return <Badge variant={item.variant}>{item.label}</Badge>;
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const item = orderMap[status];
  return <Badge variant={item.variant}>{item.label}</Badge>;
}

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const item = ticketMap[status];
  return <Badge variant={item.variant}>{item.label}</Badge>;
}
