import { api } from "../api/api";
import useLoad from "../hooks/useLoad";
import { attempt, label } from "../utils";

export default function OrderQueue() {
  const [orders, reload] = useLoad(api.queue, [], 5000);

  const move = async (orderId, status) => {
    await attempt(() => api.setOrderStatus(orderId, status), `Order #${orderId}: ${status}`);
    reload();
  };

  return (
    <section>
      <h2>Order Queue</h2>
      <table className="centered-table">
        <thead>
          <tr><th>Order</th><th>Customer</th><th>Items</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {orders.length === 0 && <tr><td colSpan="5">No orders waiting.</td></tr>}
          {orders.map((order) => (
            <tr key={order.order_id}>
              <td>#{order.order_id}</td>
              <td>{order.customer_name}</td>
              <td>{order.items.map((i) => `${i.quantity} × ${i.item_name}`).join(", ")}</td>
              <td>{label(order.status)}</td>
              <td>
                {order.status === "paid" ? (
                  <button className="refil-btn" onClick={() => move(order.order_id, "preparing")}>Start</button>
                ) : (
                  <button className="refil-btn" onClick={() => move(order.order_id, "completed")}>Complete</button>
                )}{" "}
                <button className="delete-btn" onClick={() => {
                  if (window.confirm(`Cancel and refund order #${order.order_id}?`)) move(order.order_id, "cancelled");
                }}>Cancel</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
