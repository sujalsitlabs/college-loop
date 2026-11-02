import { OrderStatusBadge } from "@/components/status-badge";
import { getAllOrders } from "@/lib/queries";
import { formatDate, formatINR } from "@/lib/utils";

export default async function AdminTransactionsPage() {
  const orders = await getAllOrders();
  return (
    <div className="overflow-hidden rounded-xl border">
      <table className="w-full text-sm">
        <thead className="bg-muted/60 text-left">
          <tr>
            <th className="p-3">When</th>
            <th className="p-3">Item</th>
            <th className="p-3">Buyer</th>
            <th className="p-3">Seller</th>
            <th className="p-3">Amount</th>
            <th className="p-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-t">
              <td className="p-3">{formatDate(order.created_at)}</td>
              <td className="p-3">{order.listing?.title}</td>
              <td className="p-3">{order.buyer?.full_name}</td>
              <td className="p-3">{order.seller?.full_name}</td>
              <td className="p-3">{formatINR(order.amount)}</td>
              <td className="p-3">
                <OrderStatusBadge status={order.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
