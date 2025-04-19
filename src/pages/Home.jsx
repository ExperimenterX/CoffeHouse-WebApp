import React, { useState } from "react";
import "./Home.css"; // Link to your CSS file
import CoffeLoader from "../components/CoffeLoader"; // Import the loader component
import { useEffect } from "react";

export default function Home() {
  const [email, setEmail] = useState("");
//   const [currentSlide, setCurrentSlide] = useState(0);\
    const [loading, setLoading] = useState(true);

  const coffeeProducts = [
    {
      name: "Lungo Coffee",
      price: "Rs. 199",
      description: "Espresso + water",
      image: "/images/lungo.jpg",
    },
    {
      name: "Dalgona Coffee",
      price: "Rs. 159",
      description: "Whipped frothy drink",
      image: "/images/dalgona.jpg",
    },
    {
      name: "Iced Coffee",
      price: "Rs. 145",
      description: "Chilled classic brew",
      image: "/images/iced.jpg",
    },
    {
      name: "Filter Coffee",
      price: "Rs. 59",
      description: "Traditional filter brew",
      image: "/images/filter.jpg",
    },
  ];

  const dessertProducts = [
    {
      name: "Chocolate Tiramisu",
      price: "Rs. 250",
      description: "Coffee dessert",
      image: "/images/tiramisu.jpg",
    },
    {
      name: "Churros",
      price: "Rs. 170",
      description: "Fried pastry with dip",
      image: "/images/churros.jpg",
    },
    {
      name: "Lamingtons",
      price: "Rs. 290",
      description: "Sponge & chocolate",
      image: "/images/lamingtons.jpg",
    },
  ];

  const testimonials = [
    {
      name: "Jane Adams",
      role: "Regular Customer",
      image: "/images/user1.png",
      rating: 5,
      comment: "Consistently great coffee and service!",
    },
    {
      name: "Sam Williams",
      role: "Entrepreneur",
      image: "/images/user2.png",
      rating: 5,
      comment: "My go-to coffee place. Love it!",
    },
    {
      name: "Angela Gonzales",
      role: "Coffee Enthusiast",
      image: "/images/user3.png",
      rating: 5,
      comment: "Fantastic quality and fast service.",
    },
  ];

    useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 3000); // Simulate loading for 3 seconds
        return () => clearTimeout(timer); // Cleanup the timer on component unmount
    },[]);


    if (loading) return <CoffeLoader />; // Show loader while loading

  return (
    <div className="home-container">
      {/* Hero Section */}
      <header className="hero">
        <div className="navbar">
          <div className="logo">CoffeeHouse </div>
          <nav>
            <a href="#">Shop</a>
            <a href="#">About</a>
            <a href="#">Login</a>
          </nav>
        </div>
        <div className="hero-text">
          <h1>We serve the richest coffee in the city!</h1>
          <button>Order Now</button>
        </div>
      </header>

      {/* Icons Section */}
      <section className="icons">
        <div className="icon">☕ Hot Coffee</div>
        <div className="icon">🧊 Cold Drinks</div>
        <div className="icon">🍵 Cup Coffee</div>
        <div className="icon">🍰 Desserts</div>
      </section>

      {/* Coffee Section */}
      <section className="section">
        <h2>Our Special Coffee</h2>
        <div className="product-list">
          {coffeeProducts.map((item, i) => (
            <div className="product-card" key={i}>
              <img src={item.image} alt={item.name} />
              <h3>{item.name}</h3>
              <p>{item.description}</p>
              <div className="product-footer">
                <span>{item.price}</span>
                <button>Add</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dessert Section */}
      <section className="section">
        <h2>Our Special Desserts</h2>
        <div className="product-list">
          {dessertProducts.map((item, i) => (
            <div className="product-card" key={i}>
              <img src={item.image} alt={item.name} />
              <h3>{item.name}</h3>
              <p>{item.description}</p>
              <div className="product-footer">
                <span>{item.price}</span>
                <button>Add</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="section testimonials">
        <h2>Our Happy Customers</h2>
        <div className="testimonial-list">
          {testimonials.map((t, i) => (
            <div className="testimonial-card" key={i}>
              <img src={t.image} alt={t.name} />
              <h4>{t.name}</h4>
              <p className="role">{t.role}</p>
              <p className="comment">"{t.comment}"</p>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="newsletter">
        <h2>Join and get 15% Off</h2>
        <p>Subscribe to our newsletter for discounts and updates.</p>
        <div className="subscribe">
          <input
            type="email"
            value={email}
            placeholder="Enter your email"
            onChange={(e) => setEmail(e.target.value)}
          />
          <button>Subscribe</button>
        </div>
      </section>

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
