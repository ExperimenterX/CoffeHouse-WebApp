// const BASE_URL = "https://coffehouse-web-production.up.railway.app";
const BASE_URL = "http://localhost:8888"; // Uncomment for local development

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

export async function fetchBaristas() {
    try {
        const response = await fetch(`${BASE_URL}/baristas`);
        if (!response.ok) {
            throw new Error("Failed to fetch baristas");
        }
        return await response.json();
    } catch (error) {
        console.error("Error fetching baristas:", error);
        return []; // Rethrow the error to be handled by the caller
    }
}

export async function fetchManagers() {
    try {
        const response = await fetch(`${BASE_URL}/managers`);
        if (!response.ok) {
            throw new Error("Failed to fetch managers");
        }
        return await response.json();
    } catch (error) {
        console.error("Error fetching managers:", error);
        return []; // Rethrow the error to be handled by the caller
    }
}

export async function fetchOrders() {
    try {
        const response = await fetch(`${BASE_URL}/orders`);
        if (!response.ok) {
            throw new Error("Failed to fetch orders");
        }
        return await response.json();
    } catch (error) {
        console.error("Error fetching orders:", error);
        return []; // Rethrow the error to be handled by the caller
    }
}

export async function placeRefillOrder(order) {
    try {
        const response = await fetch(`${BASE_URL}/orders`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(order),
        });
        if (!response.ok) {
            throw new Error("Failed to place refill order");
        }
        return await response.json();
    } catch (error) {
        console.error("Error placing refill order:", error);
        throw error; // Rethrow the error to be handled by the caller
    }
}

export async function addBarista(barista) {
    try {
        const response = await fetch(`${BASE_URL}/baristas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(barista),
        });
        if (!response.ok) {
            throw new Error("Failed to add barista");
        }
        return await response.json();
    } catch (error) {
        console.error("Error adding barista:", error);
        throw error; // Rethrow the error to be handled by the caller
    }
}

export async function updateBarista(barista) {
    try {
        const response = await fetch(`${BASE_URL}/baristas/${barista.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(barista),
        });
        if (!response.ok) {
            throw new Error("Failed to update barista");
        }
        return await response.json();
    } catch (error) {
        console.error("Error updating barista:", error);
        throw error; // Rethrow the error to be handled by the caller
    }
}

export async function deleteBarista(baristaId) {
    try {
        const response = await fetch(`${BASE_URL}/baristas/${baristaId}`, {
            method: "DELETE",
        });
        if (!response.ok) {
            throw new Error("Failed to delete barista");
        }
        return await response.json();
    } catch (error) {
        console.error("Error deleting barista:", error);
        throw error; // Rethrow the error to be handled by the caller
    }
}
