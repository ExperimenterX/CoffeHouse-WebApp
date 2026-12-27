import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { api, getSession, saveSession } from "../api/api";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const [mustChange, setMustChange] = useState(getSession()?.user.must_change_password ?? false);

  const enter = (session) => {
    saveSession(session);
    if (session.user.must_change_password) {
      setMustChange(true);
      return;
    }
    toast.success(`Welcome, ${session.user.name}`);
    navigate(session.user.role === "manager" ? "/manage" : "/barista");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    try {
      if (!mustChange) {
        enter(await api.login(form.get("email"), form.get("password")));
      } else if (form.get("new_password") !== form.get("repeat_password")) {
        toast.error("The new passwords do not match");
      } else {
        enter(await api.changePassword(form.get("current_password"), form.get("new_password")));
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header className="navbar" style={{ cursor: "pointer" }} onClick={() => navigate("/")}>
        CoffeeHouse
      </header>

      <div style={{ flexGrow: 1, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <div className="login wrap">
          <div className="h1">{mustChange ? "Set a New Password" : "Staff Login"}</div>
          <form onSubmit={handleSubmit} key={mustChange ? "change" : "login"}>
            {mustChange ? (
              <>
                <input type="password" name="current_password" placeholder="Temporary password" required />
                <input type="password" name="new_password" placeholder="New password (10+ characters)" minLength={10} maxLength={72} required />
                <input type="password" name="repeat_password" placeholder="Repeat new password" required />
                <input value="Save password" className="btn" type="submit" />
              </>
            ) : (
              <>
                <input type="text" name="email" inputMode="email" autoComplete="username" placeholder="Email" required />
                <input type="password" name="password" autoComplete="current-password" placeholder="Password" required />
                <input value="Login" className="btn" type="submit" />
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
