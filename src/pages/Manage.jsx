import Catalog from "../components/manage/Catalog";
import Dashboard from "../components/manage/Dashboard";
import Employees from "../components/manage/Employees";
import Stock from "../components/manage/Stock";
import OrderQueue from "../components/OrderQueue";
import StaffHeader from "../components/StaffHeader";
import "./Manage.css";

export default function Manage() {
  return (
    <div className="manage-container">
      <StaffHeader />
      <main className="content">
        <h1>Manage</h1>
        <p className="subtitle">Your beloved servers, Delivering your best coffees.</p>
        <Dashboard />
        <OrderQueue />
        <Stock />
        <Employees />
        <Catalog />
      </main>
    </div>
  );
}
