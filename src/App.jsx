import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getSession } from "./api/api";
import Barista from "./pages/Barista";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Manage from "./pages/Manage";

// Convenience only: the backend enforces every permission.
function RequireRole({ role, children }) {
  const user = getSession()?.user;
  if (!user || user.must_change_password || user.role !== role) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/barista" element={<RequireRole role="barista"><Barista /></RequireRole>} />
        <Route path="/manage" element={<RequireRole role="manager"><Manage /></RequireRole>} />
      </Routes>
      <ToastContainer position="top-center" autoClose={3000} />
    </BrowserRouter>
  );
}

export default App;
