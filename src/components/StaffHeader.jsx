import { useNavigate } from "react-router-dom";
import { clearSession, getSession } from "../api/api";

export default function StaffHeader() {
  const navigate = useNavigate();
  return (
    <header className="navbar">
      <span onClick={() => navigate("/")} style={{ cursor: "pointer" }}>CoffeeHouse</span>
      <span className="staff-user">
        {getSession()?.user.name}
        <button className="link-btn" onClick={() => { clearSession(); navigate("/login"); }}>
          Sign out
        </button>
      </span>
    </header>
  );
}
