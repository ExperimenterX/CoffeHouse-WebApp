import { useCallback } from "react";
import { api } from "../api/api";
import useLoad from "../hooks/useLoad";
import { attempt, label, money } from "../utils";

export default function OrderTracker({ token, onDismiss }) {
  const load = useCallback(() => api.trackOrder(token), [token]);
  const [order, reload] = useLoad(load, null, 5000);
  if (!order) return null;

  const cancel = async () => {
    await attempt(() => api.cancelOrder(token), "Order cancelled and refunded");
    reload();
  };
  const finished = order.status === "completed" || order.status === "cancelled";

  return (
    <aside className="order-tracker">
      <strong>Order #{order.order_id}</strong>: {label(order.status)} · {money(order.total_amt)}
      {order.status === "paid" && <button onClick={cancel}>Cancel order</button>}
      {finished && <button onClick={onDismiss}>Dismiss</button>}
    </aside>
  );
}
