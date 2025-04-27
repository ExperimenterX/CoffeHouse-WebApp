const BASE_URL = "https://coffehouse-web-production.up.railway.app";

export async function fetchMenuItems() {
    try {
        const response = await fetch(`${BASE_URL}/menuitems`);
        if (!response.ok) {
            throw new Error("Failed to fetch menu items");
        }
        return await response.json();
    } catch (error) {
        console.error("Error fetching menu items:", error);
        return []; // Rethrow the error to be handled by the caller
    }
}