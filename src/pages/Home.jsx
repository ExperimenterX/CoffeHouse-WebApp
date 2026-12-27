import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { api } from "../api/api";
import AskAssistant from "../components/AskAssistant";
import CoffeLoader from "../components/CoffeLoader";
import OrderSummaryModal from "../components/OrderSummaryModal";
import OrderTracker from "../components/OrderTracker";
import useLoad from "../hooks/useLoad";
import { label, money } from "../utils";
import "./Home.css";

const TRACKING_KEY = "coffeehouse.order";

export default function Home() {
  const [glutenFree, setGlutenFree] = useState(false);
  const loadMenu = useCallback(() => api.menu(glutenFree), [glutenFree]);
  const [menuItems, reloadMenu] = useLoad(loadMenu, null);
  const [onShift] = useLoad(api.onShift, []);
  const [quantities, setQuantities] = useState({});
  const [basket, setBasket] = useState({});
  const [facts, setFacts] = useState({});
  const [activeFactItem, setActiveFactItem] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [tracking, setTracking] = useState(() => sessionStorage.getItem(TRACKING_KEY));

  const changeQuantity = (item, delta) => {
    const next = Math.min(20, Math.max(0, (quantities[item.name] || 0) + delta));
    setQuantities((prev) => ({ ...prev, [item.name]: next }));
    // Keep the item so it stays in the basket when the menu filter hides it.
    setBasket((prev) => ({ ...prev, [item.name]: item }));
  };

  const toggleFact = async (name) => {
    if (activeFactItem === name) return setActiveFactItem(null);
    setActiveFactItem(name);
    if (facts[name]) return undefined;
    try {
      const { answer } = await api.ask(`Tell me about the ${name}.`);
      setFacts((prev) => ({ ...prev, [name]: answer }));
    } catch (error) {
      toast.error(error.message);
      setActiveFactItem(null);
    }
    return undefined;
  };

  const trackOrder = (token) => {
    if (token) sessionStorage.setItem(TRACKING_KEY, token);
    else sessionStorage.removeItem(TRACKING_KEY);
    setTracking(token);
  };

  if (!menuItems) return <CoffeLoader />;

  const sections = [
    ["Hot Coffee", menuItems.filter((i) => i.hot_or_cold === "hot" && i.type !== "snack")],
    ["Cold Drinks", menuItems.filter((i) => i.hot_or_cold === "cold" && i.type !== "snack")],
    ["Snacks", menuItems.filter((i) => i.type === "snack" || i.type === "dessert")],
  ];
  const orderList = Object.values(basket).filter((i) => quantities[i.name] > 0);
  const count = orderList.reduce((sum, i) => sum + quantities[i.name], 0);

  const card = (item) => (
    <div className="product-card no-image" key={item.name}>
      <h3>{item.name}</h3>
      <p>
        <strong>Size:</strong> {label(item.size)} <br />
        <strong>Type:</strong> {label(item.type)} <br />
        <strong>Temperature:</strong> {label(item.hot_or_cold)} <br />
        <strong>Price:</strong>{" "}
        {item.promotion ? (
          <><s>{money(item.price)}</s> {money(item.discounted_price)}</>
        ) : money(item.price)}
      </p>
      <div className="tags">
        {item.promotion && <span>{item.promotion}</span>}
        {item.is_gluten_free && <span>Gluten free</span>}
        {item.is_vegan && <span>Vegan</span>}
        {!item.available && <span className="sold-out">Sold out</span>}
      </div>
      <div className="product-footer" style={{ position: "relative" }}>
        <div className="qty-controls">
          <button onClick={() => changeQuantity(item, -1)}>-</button>
          <span>{quantities[item.name] || 0}</span>
          <button onClick={() => changeQuantity(item, 1)} disabled={!item.available}>+</button>
          <button className="fact-icon" title="About this item" onClick={() => toggleFact(item.name)}>💡</button>
        </div>
        {activeFactItem === item.name && (
          <div className="fact-popup"><p>{facts[item.name] || "Loading…"}</p></div>
        )}
      </div>
    </div>
  );

  return (
    <div className="home-container">
      <header className="hero">
        <div className="navbar">
          <div className="logo">CoffeeHouse</div>
          <nav><Link to="/login">Login</Link></nav>
        </div>
        <div className="hero-text">
          <h1>We serve the richest coffee in the city!</h1>
        </div>
        {onShift.length > 0 && <div className="barista-profile">👤 {onShift.join(", ")}</div>}
      </header>

      <section className="icons">
        <div className="icon">☕ Hot Coffee</div>
        <div className="icon">🧊 Cold Drinks</div>
        <div className="icon">🍵 Tea Cup</div>
        <div className="icon">🍰 Desserts</div>
      </section>

      {tracking && <OrderTracker token={tracking} onDismiss={() => trackOrder(null)} />}

      <label className="diet-filter">
        <input type="checkbox" checked={glutenFree} onChange={(e) => setGlutenFree(e.target.checked)} />
        {" "}Gluten-free items only
      </label>

      {sections.map(([title, items]) => items.length > 0 && (
        <section className="section" key={title}>
          <h2>{title}</h2>
          <div className="product-list">{items.map(card)}</div>
        </section>
      ))}

      <AskAssistant />

      <div style={{ textAlign: "center", margin: "40px" }}>
        <button className="order-now-button" disabled={count === 0} onClick={() => setShowModal(true)}>
          Order Now ({count})
        </button>
      </div>

      {showModal && (
        <OrderSummaryModal
          orderList={orderList}
          quantities={quantities}
          onClose={() => setShowModal(false)}
          onPaid={(token) => {
            trackOrder(token);
            setQuantities({});
            setShowModal(false);
            reloadMenu();
            toast.success("Order paid. We'll start making it soon!");
          }}
        />
      )}

      <footer className="footer">
        <div className="social-footer">
          <ul className="social-icons">
            {["LinkedIn", "GitHub", "Instagram", "YouTube"].map((site) => (
              <li key={site}>
                <a href={`https://${site.toLowerCase()}.com/`} target="_blank" rel="noreferrer">{site}</a>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </div>
  );
}
