import { useState } from "react";
import { api } from "../../api/api";
import useLoad from "../../hooks/useLoad";
import { attempt, label, money } from "../../utils";

const ACTIONS = { pending: ["approve", "reject"], approved: ["fulfill", "reject"] };

export default function Stock() {
  const [inventory, reloadInventory] = useLoad(api.inventory, [], 15000);
  const [requests, reloadRequests] = useLoad(api.restockRequests, [], 15000);
  const [quantities, setQuantities] = useState({});

  const review = async (requestId, action) => {
    await attempt(() => api.reviewRestock(requestId, action), `Request ${action} done`);
    reloadRequests();
    reloadInventory();
  };

  const refill = async (name) => {
    const quantity = Number(quantities[name]);
    if (!(quantity > 0)) return;
    if (await attempt(() => api.refill(name, quantity), `Refill placed for ${label(name)}`)) {
      setQuantities((prev) => ({ ...prev, [name]: "" }));
      reloadInventory();
    }
  };

  return (
    <>
      <section>
        <h2>Restock Requests</h2>
        <table className="centered-table">
          <thead><tr><th>Ingredient</th><th>Quantity</th><th>Requested by</th><th>Note</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {requests.length === 0 && <tr><td colSpan="6">No requests.</td></tr>}
            {requests.map((r) => (
              <tr key={r.request_id}>
                <td>{label(r.item_name)}</td><td>{r.quantity}</td><td>{r.requested_by}</td>
                <td>{r.note}</td><td>{label(r.status)}</td>
                <td>
                  {(ACTIONS[r.status] || []).map((action) => (
                    <button key={action} className={action === "reject" ? "delete-btn" : "refil-btn"}
                      onClick={() => review(r.request_id, action)}>
                      {label(action)}
                    </button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Inventory Restock</h2>
        <table className="centered-table">
          <thead><tr><th>Ingredient</th><th>Cost per unit</th><th>Remaining stock</th><th>Quantity</th><th>Actions</th></tr></thead>
          <tbody>
            {inventory.map((item) => (
              <tr key={item.name}>
                <td>{label(item.name)}</td>
                <td>{money(item.price)}</td>
                <td>{item.stock_quantity} {item.unit}</td>
                <td>
                  <input type="number" min="0.01" step="0.01" placeholder={`Qty (${item.unit})`}
                    value={quantities[item.name] || ""}
                    onChange={(e) => setQuantities((prev) => ({ ...prev, [item.name]: e.target.value }))} />
                </td>
                <td><button className="refil-btn" onClick={() => refill(item.name)}>Place Refill</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
