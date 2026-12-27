import { useState } from "react";
import { api } from "../api/api";
import { attempt, money } from "../utils";
import "./OrderSummaryModal.css";

const METHODS = [["cash", "Cash"], ["credit_card", "Credit Card"], ["debit_card", "Debit Card"]];

// Step 1 reviews the basket; step 2 shows the server's total and takes a simulated payment.
export default function OrderSummaryModal({ orderList, quantities, onClose, onPaid }) {
  const [customer, setCustomer] = useState({ name: "", email: "" });
  const [order, setOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [busy, setBusy] = useState(false);

  const estimate = orderList.reduce((sum, item) => sum + item.discounted_price * quantities[item.name], 0);

  const run = async (action) => {
    setBusy(true);
    await attempt(action);
    setBusy(false);
  };

  const placeOrder = (e) => {
    e.preventDefault();
    run(async () => setOrder(await api.createOrder({
      order_info: orderList.map((i) => ({ item_name: i.name, quantity: quantities[i.name] })),
      customer: { name: customer.name, email: customer.email || null },
    })));
  };

  const pay = () => run(async () => {
    await api.payOrder(order.tracking_token, paymentMethod);
    onPaid(order.tracking_token);
  });

  const cancel = () => run(async () => {
    if (order) await api.cancelOrder(order.tracking_token);
    onClose();
  });

  return (
    <div className="modal-overlay">
      <form className="modal-box" onSubmit={placeOrder}>
        <h2>Order Summary</h2>
        <table className="summary-table">
          <thead><tr><th>Item</th><th>Qty</th><th>Price</th></tr></thead>
          <tbody>
            {orderList.map((item) => (
              <tr key={item.name}>
                <td>{item.name}</td>
                <td>{quantities[item.name]}</td>
                <td>{money(item.discounted_price * quantities[item.name])}</td>
              </tr>
            ))}
            {order && order.discount_total > 0 && (
              <tr><td colSpan="2">Discounts included</td><td>−{money(order.discount_total)}</td></tr>
            )}
            <tr>
              <td colSpan="2"><strong>{order ? "Total" : "Estimated total"}</strong></td>
              <td><strong>{money(order ? order.total_amt : estimate)}</strong></td>
            </tr>
          </tbody>
        </table>

        {!order ? (
          <div className="payment-method">
            <input placeholder="Your name" value={customer.name} maxLength={100} required
              onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />{" "}
            <input type="email" placeholder="Email (optional)" value={customer.email}
              onChange={(e) => setCustomer({ ...customer, email: e.target.value })} />
          </div>
        ) : (
          <div className="payment-method">
            <label>Payment Method:</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              {METHODS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
            <p><small>Payment is simulated. No card details are collected.</small></p>
          </div>
        )}

        <div className="modal-actions">
          {/* Distinct keys stop one click from also submitting the next step. */}
          {!order ? (
            <button key="place" type="submit" className="confirm-btn" disabled={busy}>Place Order</button>
          ) : (
            <button key="pay" type="button" className="confirm-btn" disabled={busy} onClick={pay}>Pay</button>
          )}
          {!confirmCancel ? (
            <button type="button" className="cancel-btn" onClick={() => setConfirmCancel(true)}>Cancel</button>
          ) : (
            <div className="confirm-cancel">
              <p>Are you sure you want to cancel?</p>
              <div>
                <button type="button" className="yes-btn" disabled={busy} onClick={cancel}>Yes</button>
                <button type="button" className="no-btn" onClick={() => setConfirmCancel(false)}>No</button>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
