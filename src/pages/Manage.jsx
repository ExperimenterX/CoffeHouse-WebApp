import React from "react";

export default function Manage() {
    return (
        <>
        <div
        style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
        }}

        >
        {/* CoffeeHouse Header */}
        <header
            className="navbar"
            style={{
            justifyContent: "left",
            padding: "1.5rem",
            backgroundColor: "#a14a3a",
            fontSize: "2rem",
            fontWeight: "bold",
            fontFamily: "'Garamond', serif",
            color: "white",
            }}
        >
            CoffeeHouse
        </header>
        </div>
        <div>
            <h1>Manage</h1>
            <p>Manage your menu items here.</p>
        </div>
        </>
    );
}