import { getAllTickets } from "@/lib/queries";
import { AdminTicketList } from "@/components/admin-ticket-list";

export default async function AdminSupportPage() {
  const tickets = await getAllTickets();
  return <AdminTicketList tickets={tickets} />;
}
