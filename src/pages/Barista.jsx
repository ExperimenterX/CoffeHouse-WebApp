import { api } from "../api/api";
import OrderQueue from "../components/OrderQueue";
import StaffHeader from "../components/StaffHeader";
import useLoad from "../hooks/useLoad";
import { attempt, label, shortTime } from "../utils";
import "./Manage.css";

export default function Barista() {
  const [schedule] = useLoad(api.mySchedule, null);
  const [inventory] = useLoad(api.inventory, []);
  const [requests, reloadRequests] = useLoad(api.restockRequests, [], 15000);

  const submitRequest = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    const ok = await attempt(
      () => api.requestRestock({
        item_name: data.get("item_name"),
        quantity: Number(data.get("quantity")),
        note: data.get("note") || null,
      }),
      "Restock requested",
    );
    if (ok) {
      form.reset();
      reloadRequests();
    }
  };

  return (
    <div className="manage-container">
      <StaffHeader />
      <main className="content">
        <h1>Barista</h1>
        <OrderQueue />

        <h2>My Schedule</h2>
        {schedule && (
          <>
            <p className="subtitle">Assigned hours this month: <strong>{schedule.assigned_hours}</strong></p>
            <table className="centered-table">
              <thead><tr><th>Day</th><th>Start</th><th>End</th></tr></thead>
              <tbody>
                {schedule.shifts.length === 0 && <tr><td colSpan="3">No shifts assigned.</td></tr>}
                {schedule.shifts.map((s) => (
                  <tr key={s.day}><td>{s.day}</td><td>{shortTime(s.start_time)}</td><td>{shortTime(s.end_time)}</td></tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        <h2>Request a Restock</h2>
        <form className="inline-form" onSubmit={submitRequest}>
          <select name="item_name" required defaultValue="">
            <option value="" disabled>Ingredient</option>
            {inventory.map((i) => (
              <option key={i.name} value={i.name}>{label(i.name)} ({i.stock_quantity} {i.unit} left)</option>
            ))}
          </select>
          <input type="number" name="quantity" min="0.01" step="0.01" placeholder="Quantity" required />
          <input type="text" name="note" maxLength={255} placeholder="Note (optional)" />
          <button type="submit" className="add-btn">Send request</button>
        </form>
        <table className="centered-table">
          <thead><tr><th>Ingredient</th><th>Quantity</th><th>Status</th></tr></thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.request_id}><td>{label(r.item_name)}</td><td>{r.quantity}</td><td>{label(r.status)}</td></tr>
            ))}
          </tbody>
        </table>
      </main>
    </div>
  );
}
