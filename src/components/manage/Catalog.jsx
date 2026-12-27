import { useCallback } from "react";
import { api } from "../../api/api";
import useLoad from "../../hooks/useLoad";
import { DAYS, attempt, shortTime } from "../../utils";

const FLAGS = [["is_gluten_free", "Gluten free"], ["is_vegan", "Vegan"], ["contains_dairy", "Contains dairy"]];
const toText = (v) => (v === null ? "" : String(v));
const toFlag = (v) => (v === "" ? null : v === "true");

export default function Catalog() {
  const [promotions, reloadPromotions] = useLoad(api.promotions, []);
  const loadMenu = useCallback(() => api.menu(false), []);
  const [menu, reloadMenu] = useLoad(loadMenu, []);

  const create = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    const ok = await attempt(
      () => api.createPromotion({
        description: data.get("description"),
        discount: Number(data.get("discount")),
        day: data.get("day") || null,
        start_time: data.get("start_time") || null,
        end_time: data.get("end_time") || null,
        items: data.getAll("items"),
      }),
      "Promotion created",
    );
    if (ok) {
      form.reset();
      reloadPromotions();
    }
  };

  const toggle = async (promo) => {
    await attempt(() => api.togglePromotion(promo.promo_id, !promo.is_active));
    reloadPromotions();
  };

  const setFlag = async (item, key, value) => {
    const flags = Object.fromEntries(FLAGS.map(([k]) => [k, item[k]]));
    await attempt(() => api.setDietary(item.name, { ...flags, [key]: toFlag(value) }), "Saved");
    reloadMenu();
  };

  return (
    <>
      <section>
        <h2>Promotions</h2>
        <table className="centered-table">
          <thead><tr><th>Description</th><th>Discount</th><th>When</th><th>Items</th><th>Active</th></tr></thead>
          <tbody>
            {promotions.map((p) => (
              <tr key={p.promo_id}>
                <td>{p.description}</td>
                <td>{p.discount}%</td>
                <td>{p.day || "Every day"} {p.start_time && `${shortTime(p.start_time)}–${shortTime(p.end_time)}`}</td>
                <td>{p.items.join(", ")}</td>
                <td><input type="checkbox" checked={p.is_active} onChange={() => toggle(p)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <form className="add-form" onSubmit={create}>
          <h3>New Promotion</h3>
          <input type="text" name="description" placeholder="Description" maxLength={255} required />
          <input type="number" name="discount" placeholder="Discount %" min="0.01" max="99.99" step="0.01" required />
          <select name="day" defaultValue="">
            <option value="">Every day</option>
            {DAYS.map((d) => <option key={d}>{d}</option>)}
          </select>
          <p>Leave both times blank for all day.</p>
          <input type="time" name="start_time" />
          <input type="time" name="end_time" />
          <select name="items" multiple required size={Math.min(menu.length, 7)}>
            {menu.map((m) => <option key={m.name}>{m.name}</option>)}
          </select>
          <button type="submit" className="add-btn">Create</button>
        </form>
      </section>

      <section>
        <h2>Dietary Information</h2>
        <table className="centered-table">
          <thead><tr><th>Item</th>{FLAGS.map(([k, title]) => <th key={k}>{title}</th>)}</tr></thead>
          <tbody>
            {menu.map((item) => (
              <tr key={item.name}>
                <td>{item.name}</td>
                {FLAGS.map(([key]) => (
                  <td key={key}>
                    <select value={toText(item[key])} onChange={(e) => setFlag(item, key, e.target.value)}>
                      <option value="">Not recorded</option>
                      <option value="true">Yes</option>
                      <option value="false">No</option>
                    </select>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
