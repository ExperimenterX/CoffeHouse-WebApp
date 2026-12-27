import { useCallback, useState } from "react";
import { api, getSession } from "../../api/api";
import useLoad from "../../hooks/useLoad";
import { DAYS, attempt, money, shortTime } from "../../utils";

const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function monthRange() {
  const now = new Date();
  return [
    iso(new Date(now.getFullYear(), now.getMonth(), 1)),
    iso(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
  ];
}

function DayPicker({ selected = [] }) {
  return (
    <div className="day-checkboxes">
      <legend>Days Working</legend>
      <div className="checkbox-container">
        {DAYS.map((day) => (
          <label key={day} className="checkbox-label">
            <input type="checkbox" name="days_working" value={day} defaultChecked={selected.includes(day)} />
            <span>{day}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export default function Employees() {
  const [managers, reloadManagers] = useLoad(api.managers, []);
  const [baristas, reloadBaristas] = useLoad(api.baristas, []);
  const loadHours = useCallback(() => api.hours(...monthRange()), []);
  const [hours, reloadHours] = useLoad(loadHours, []);
  const [editing, setEditing] = useState(null);
  const [issued, setIssued] = useState(null);

  const reload = () => {
    reloadManagers();
    reloadBaristas();
    reloadHours();
  };

  const hoursFor = (ssn) => hours.find((h) => h.ssn === ssn)?.hours ?? 0;
  const myEmail = getSession()?.user.email;

  const enroll = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    const ok = await attempt(async () => {
      setIssued(await api.enroll({
        ...Object.fromEntries(["ssn", "name", "email", "role"].map((k) => [k, data.get(k)])),
        salary: Number(data.get("salary")),
        days_working: data.getAll("days_working"),
        start_time: data.get("start_time") || null,
        end_time: data.get("end_time") || null,
      }));
    }, "Employee enrolled");
    if (ok) {
      form.reset();
      reload();
    }
  };

  const save = async (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const ok = await attempt(async () => {
      await api.updateEmployee(editing.ssn, {
        name: data.get("name"),
        email: data.get("email"),
        salary: Number(data.get("salary")),
        manager_ssn: data.get("manager_ssn") || null,
      });
      const days_working = data.getAll("days_working");
      const start_time = data.get("start_time");
      const end_time = data.get("end_time");
      // Blank times mean "leave the current schedule alone".
      if (start_time && end_time) {
        await api.setSchedule(editing.ssn, { days_working, start_time, end_time });
      }
    }, "Employee updated");
    if (ok) {
      setEditing(null);
      reload();
    }
  };

  const reset = async (ssn) => {
    if (window.confirm("Issue a new temporary password? The old one stops working.")) {
      await attempt(async () => setIssued(await api.resetCredentials(ssn)));
      reload();
    }
  };

  const deactivate = async (barista) => {
    if (window.confirm(`Deactivate ${barista.name}? They will no longer be able to sign in.`)) {
      await attempt(() => api.deactivate(barista.ssn), "Employee deactivated");
      reload();
    }
  };

  return (
    <>
      {issued && (
        <div className="credential-banner">
          Temporary password for <strong>{issued.email}</strong>: <code>{issued.temporary_password}</code>
          <p>It is shown only once. It must be changed at first sign-in.</p>
          <button className="link-btn dark" onClick={() => setIssued(null)}>Done</button>
        </div>
      )}

      <section>
        <h2>Managers</h2>
        <table className="centered-table">
          <thead><tr><th>Name</th><th>Email</th><th>Ownership (%)</th><th>Login</th></tr></thead>
          <tbody>
            {managers.map((m) => (
              <tr key={m.ssn}>
                <td>{m.name}</td><td>{m.email}</td><td>{m.ownership}</td>
                <td>{m.email === myEmail ? "You" : (
                  <button className="refil-btn" onClick={() => reset(m.ssn)}>Issue password</button>
                )}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Baristas</h2>
        <table className="centered-table">
          <thead>
            <tr><th>Name</th><th>SSN</th><th>Salary</th><th>Reports to</th><th>Weekly shifts</th><th>Hours this month</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {baristas.map((b) => (
              <tr key={b.ssn} className={b.is_active ? "" : "inactive"}>
                <td>{b.name}<br /><small>{b.email}</small></td>
                <td>•••-••-{b.ssn.slice(-4)}</td>
                <td>{money(b.salary)}</td>
                <td>{b.manager_name}</td>
                <td>
                  {b.shifts.map((s) => (
                    <div key={s.day}>{s.day.slice(0, 3)} {shortTime(s.start_time)}–{shortTime(s.end_time)}</div>
                  ))}
                </td>
                <td>{hoursFor(b.ssn)}</td>
                <td>
                  {b.is_active ? (
                    <>
                      <button className="refil-btn" onClick={() => setEditing(b)}>Edit</button>{" "}
                      <button className="refil-btn" onClick={() => reset(b.ssn)}>
                        {b.has_account ? "Reset password" : "Issue password"}
                      </button>{" "}
                      <button className="delete-btn" onClick={() => deactivate(b)}>Deactivate</button>
                    </>
                  ) : "Deactivated"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {editing && (
          <form className="add-form" onSubmit={save} key={editing.ssn}>
            <h3>Edit {editing.name}</h3>
            <input type="text" name="name" defaultValue={editing.name} required />
            <input type="text" name="email" defaultValue={editing.email} required />
            <input type="number" name="salary" min="0" step="0.01" defaultValue={editing.salary} required />
            <select name="manager_ssn" defaultValue={editing.manager_ssn || ""}>
              <option value="">No manager</option>
              {managers.map((m) => <option key={m.ssn} value={m.ssn}>Reports to {m.name}</option>)}
            </select>
            <p>Set both times to apply the selected days from today. Leave blank to keep the schedule.</p>
            <input type="time" name="start_time" defaultValue={shortTime(editing.start_time)} />
            <input type="time" name="end_time" defaultValue={shortTime(editing.end_time)} />
            <DayPicker selected={editing.days_working} />
            <button type="submit" className="add-btn">Save</button>
            <button type="button" className="link-btn dark" onClick={() => setEditing(null)}>Close</button>
          </form>
        )}

        <form onSubmit={enroll} className="add-form">
          <h3>Enroll an Employee</h3>
          <select name="role" defaultValue="barista">
            <option value="barista">Barista</option>
            <option value="manager">Manager</option>
          </select>
          <input type="text" name="ssn" placeholder="SSN (e.g., 123-45-6789)" pattern="\d{3}-\d{2}-\d{4}" required />
          <input type="text" name="name" placeholder="Name" required />
          <input type="text" name="email" placeholder="Email" required />
          <input type="number" name="salary" min="0" step="0.01" placeholder="Annual Salary" required />
          <p>Shifts apply to baristas.</p>
          <input type="time" name="start_time" />
          <input type="time" name="end_time" />
          <DayPicker />
          <button type="submit" className="add-btn">Enroll</button>
        </form>
      </section>
    </>
  );
}
