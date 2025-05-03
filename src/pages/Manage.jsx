import React, { useState, useEffect } from "react";
import {
  fetchManagers,
  fetchBaristas,
  addBarista,
  deleteBarista,
} from "../api/api";
import "./Manage.css";
import { useNavigate } from "react-router-dom";

export default function Manage() {
  const [managers, setManagers] = useState([]);
  const [baristas, setBaristas] = useState([]);
  const [newBarista, setNewBarista] = useState({
    ssn: "",
    name: "",
    age: "",
    experience: "",
    start_time: "",
    end_time: "",
  });

  const navigate= useNavigate();
  useEffect(() => {
    loadManagers();
    loadBaristas();
  }, []);

  const loadManagers = async () => {
    try {
      const data = await fetchManagers();
      setManagers(data);
    } catch (err) {
      console.error("Failed to fetch managers", err);
    }
  };

  const loadBaristas = async () => {
    try {
      const data = await fetchBaristas();
      setBaristas(data);
    } catch (err) {
      console.error("Failed to fetch baristas", err);
    }
  };

  const handleBaristaChange = (e) => {
    const { name, value } = e.target;
    setNewBarista((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddBarista = async (e) => {
    e.preventDefault();
    try {
      await addBarista(newBarista);
      await loadBaristas();
      setNewBarista({
        ssn: "",
        name: "",
        age: "",
        experience: "",
        start_time: "",
        end_time: "",
      });
    } catch (err) {
      console.error("Error adding barista:", err);
    }
  };

  const handleDeleteBarista = async (ssn) => {
    try {
      await deleteBarista(ssn);
      await loadBaristas();
    } catch (err) {
      console.error("Error deleting barista:", err);
    }
  };

  return (
    <div className="manage-container">
      <header className="navbar">
        <span onClick={()=>navigate("/")} style={{cursor:"pointer"}}>CoffeeHouse</span>
      </header>

      <main className="content">
        <h1>Manage</h1>
        <p className="subtitle">
          Your beloved servers, Delivering your best coffees.
        </p>

        {/* Managers Table */}
        <h2>Managers</h2>
        <table className="centered-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Ownership (%)</th>
            </tr>
          </thead>
          <tbody>
            {managers.map((manager) => (
              <tr key={manager.ssn}>
                <td>{manager.name}</td>
                <td>{manager.ownership}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Baristas Section */}
        <h2 style={{ marginTop: "40px" }}>Baristas</h2>
        <table className="centered-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>SSN</th>
              <th>Age</th>
              <th>Experience (months)</th>
              <th>Start Time</th>
              <th>End Time</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {baristas.map((barista) => (
              <tr key={barista.ssn}>
                <td>{barista.name}</td>
                <td>{barista.ssn}</td>
                <td>{barista.age}</td>
                <td>{barista.experience}</td>
                <td>{barista.start_time}</td>
                <td>{barista.end_time}</td>
                <td>
                  <button
                    onClick={() => handleDeleteBarista(barista.ssn)}
                    className="delete-btn"
                  >
                    Remove Barista
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Add Barista Form */}
        <form onSubmit={handleAddBarista} className="add-form">
          <h3>Add New Barista</h3>
          <input
            type="text"
            name="ssn"
            placeholder="SSN (e.g., 123-45-6789)"
            value={newBarista.ssn}
            onChange={handleBaristaChange}
            required
          />
          <input
            type="text"
            name="name"
            placeholder="Name"
            value={newBarista.name}
            onChange={handleBaristaChange}
            required
          />
          <input
            type="number"
            name="age"
            placeholder="Age"
            value={newBarista.age}
            onChange={handleBaristaChange}
            required
          />
          <input
            type="number"
            name="experience"
            placeholder="Experience (months)"
            value={newBarista.experience}
            onChange={handleBaristaChange}
            required
          />
          <input
            type="time"
            name="start_time"
            value={newBarista.start_time}
            onChange={handleBaristaChange}
            required
          />
          <input
            type="time"
            name="end_time"
            value={newBarista.end_time}
            onChange={handleBaristaChange}
            required
          />
          <button type="submit" className="add-btn">
            Add Barista
          </button>
        </form>
      </main>
    </div>
  );
}
