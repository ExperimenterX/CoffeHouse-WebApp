import { toast } from "react-toastify";

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const money = (value) => `$${Number(value).toFixed(2)}`;

export const label = (value) =>
  value ? value.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) : "";

export const shortTime = (value) => (value ? value.slice(0, 5) : "");

// Run a mutation and report the outcome. Resolves to true on success.
export async function attempt(action, success) {
  try {
    await action();
    if (success) toast.success(success);
    return true;
  } catch (error) {
    toast.error(error.message);
    return false;
  }
}
