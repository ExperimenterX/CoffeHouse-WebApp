import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import "./Home.css"; // Link to your CSS file
import Login from "./Login"; // Import the Login component
import CoffeLoader from "../components/CoffeLoader"; // Import the loader component
import { fetchMenuItems } from "../api/api"; // Your API call
import { BrowserRouter, Routes, Route } from "react-router-dom"; // Import useNavigate for navigation
import { Link } from "react-router-dom";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
    </Routes>
  </BrowserRouter>
);

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [orderList, setOrderList] = useState([]);
  const [hotProducts, setHotProducts] = useState([]);
  const [coldProducts, setColdProducts] = useState([]);
  const [dessertProducts, setDessertProducts] = useState([]);

  useEffect(() => {
    async function loadMenu() {
      const data = await fetchMenuItems();
      const Hot = data.filter((item) => item.hot_or_cold === "hot");
      const Cold = data.filter((item) => item.hot_or_cold === "cold");
      const Snacks = data.filter(
        (item) => item.type === "snacks" || item.type === "dessert"
      );
      setHotProducts(Hot);
      setColdProducts(Cold);
      setDessertProducts(Snacks);
    }
    loadMenu();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 3000); // Simulate loading for 3 seconds
    return () => clearTimeout(timer); // Cleanup the timer on component unmount
  }, []);

  const handleAddToOrder = (item) => {
    setOrderList((prevList) => [...prevList, item]);
  };

  if (loading) return <CoffeLoader />; // Show loader while loading

  return (
    <div className="home-container">
      {/* Hero Section */}
      <header className="hero">
        <div className="navbar">
          <div className="logo">CoffeeHouse </div>
          <nav>
            <a href="#">Menu</a>
            <a href="#">About</a>
            <Link to="/login">Login</Link>
            <a href="#">Login</a>
          </nav>
        </div>
        <div className="hero-text">
          <h1>We serve the richest coffee in the city!</h1>
        </div>
      </header>

      {/* Icons Section */}
      <section className="icons">
        <div className="icon">☕ Hot Coffee</div>
        <div className="icon">🧊 Cold Drinks</div>
        <div className="icon">🍵 Tea Cup</div>
        <div className="icon">🍰 Desserts</div>
      </section>

      {/* Hot Coffee Section */}
      <section className="section">
        <h2>Hot Coffee</h2>
        <div className="product-list">
          {hotProducts.map((item, i) => (
            <div className="product-card" key={i}>
              <img src={item.image} alt={item.name} />
              <h3>{item.name}</h3>
              <p>
                <strong>Size:</strong> {item.size} <br />
                <strong>Type:</strong> {capitalize(item.type)} <br />
                <strong>Temperature:</strong> {capitalize(item.hot_or_cold)}{" "}
                <br />
                <strong>Price:</strong> ${item.price}
              </p>
              <div className="product-footer">
                <button onClick={() => handleAddToOrder(item)}>Add</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Cold Drinks Section */}
      <section className="section">
        <h2>Cold Drinks</h2>
        <div className="product-list">
          {coldProducts.map((item, i) => (
            <div className="product-card" key={i}>
              <img src={item.image} alt={item.name} />
              <h3>{item.name}</h3>
              <p>
                <strong>Size:</strong> {item.size} <br />
                <strong>Type:</strong> {capitalize(item.type)} <br />
                <strong>Temperature:</strong> {capitalize(item.hot_or_cold)}{" "}
                <br />
                <strong>Price:</strong> ${item.price}
              </p>
              <div className="product-footer">
                <button onClick={() => handleAddToOrder(item)}>Add</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Snacks Section */}
      <section className="section">
        <h2>Snacks</h2>
        <div className="product-list">
          {dessertProducts.map((item, i) => (
            <div className="product-card" key={i}>
              <img src={item.image} alt={item.name} />
              <h3>{item.name}</h3>
              <p>
                <strong>Size:</strong> {item.size} <br />
                <strong>Type:</strong> {capitalize(item.type)} <br />
                <strong>Temperature:</strong> {capitalize(item.hot_or_cold)}{" "}
                <br />
                <strong>Price:</strong> ${item.price}
              </p>
              <div className="product-footer">
                <button onClick={() => handleAddToOrder(item)}>Add</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Order Now Button */}
      <div style={{ textAlign: "center", margin: "40px" }}>
        <button className="order-now-button">
          Order Now ({orderList.length})
        </button>
      </div>

      {/* Footer */}
      <footer className="footer">
        <div className="social-footer">
          <ul className="social-icons">
            <li>
              <a
                href="https://linkedin.com/"
                className="linkedin"
                target="_blank"
              >
                LinkedIn
              </a>
            </li>
            <li>
              <a href="https://github.com/" className="github" target="_blank">
                GitHub
              </a>
            </li>
            <li>
              <a
                href="https://instagram.com/"
                className="instagram"
                target="_blank"
              >
                Instagram
              </a>
            </li>
            <li>
              <a
                href="https://youtube.com/"
                className="youtube"
                target="_blank"
              >
                YouTube
              </a>
            </li>
          </ul>
        </div>
      </footer>
    </div>
  );
}

// Helper function to capitalize text
function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}
