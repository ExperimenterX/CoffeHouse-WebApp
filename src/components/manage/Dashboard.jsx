import { api } from "../../api/api";
import useLoad from "../../hooks/useLoad";
import { money } from "../../utils";

const TILES = [
  ["Revenue", "revenue", money],
  ["Discounts given", "discounts", money],
  ["Ingredient cost", "cogs", money],
  ["Gross profit", "gross_profit", money],
  ["Restock spend", "restock_spend", money],
  ["Orders", "orders_count", String],
];

const known = (value) => (value === null ? "n/a" : money(value));

export default function Dashboard() {
  const [data] = useLoad(api.dashboard, null, 30000);
  if (!data) return <p>Loading report…</p>;

  return (
    <section>
      <h2>This Month</h2>
      <p className="subtitle">{data.start_date} to {data.end_date}. Gross profit excludes wages and overheads.</p>
      <div className="stat-row">
        {TILES.map(([title, key, format]) => (
          <div className="stat" key={key}>
            <span>{title}</span>
            <strong>{format(data.summary[key])}</strong>
          </div>
        ))}
      </div>
      {data.summary.lines_missing_cost > 0 && (
        <p className="warning">
          {data.summary.lines_missing_cost} sold line(s) have no recorded cost, so gross profit is overstated.
        </p>
      )}

      <h3>Sales by item</h3>
      <table className="centered-table">
        <thead><tr><th>Item</th><th>Units</th><th>Net sales</th><th>Discounts</th><th>Ingredient cost</th><th>Share of units</th></tr></thead>
        <tbody>
          {data.items.length === 0 && <tr><td colSpan="6">No sales yet this month.</td></tr>}
          {data.items.map((i) => (
            <tr key={i.item_name}>
              <td>{i.item_name}</td><td>{i.quantity}</td><td>{known(i.net_sales)}</td>
              <td>{money(i.discounts)}</td><td>{known(i.cogs)}</td><td>{i.share_of_units}%</td>
            </tr>
          ))}
        </tbody>
      </table>

      {data.discounts.length > 0 && (
        <>
          <h3>Discounts by promotion</h3>
          <table className="centered-table">
            <thead><tr><th>Promotion</th><th>Orders</th><th>Items</th><th>Total discount</th></tr></thead>
            <tbody>
              {data.discounts.map((d) => (
                <tr key={d.promo_id}>
                  <td>{d.description}</td><td>{d.orders_count}</td><td>{d.items}</td><td>{money(d.total_discount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}
