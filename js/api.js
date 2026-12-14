
import { auth } from "./firebase.js";
import { TELEDENT_CONFIG } from "./config.js";

const BASE_URL = TELEDENT_CONFIG.API_BASE_URL;

async function request(path, options = {}) {
    const user = auth.currentUser;

    if (!user) {
        throw new Error("Please log in first.");
    }

    const token = await user.getIdToken();

    const headers = new Headers(options.headers || {});

    headers.set("Authorization", `Bearer ${token}`);

    if (
        options.body &&
        !(options.body instanceof FormData)
    ) {
        headers.set("Content-Type", "application/json");
    }

    const response = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.message || data.error || `API error: ${response.status}`
        );
    }

    return data;
}

const api = {
    get(path) {
        return request(path);
    },

    post(path, data) {
        return request(path, {
            method: "POST",
            body: JSON.stringify(data)
        });
    },

    put(path, data) {
        return request(path, {
            method: "PUT",
            body: JSON.stringify(data)
        });
    },

    delete(path) {
        return request(path, {
            method: "DELETE"
        });
    },

    upload(path, formData) {
        return request(path, {
            method: "POST",
            body: formData
        });
    }
};

if (typeof window !== "undefined") {
    window.TELEDENT_API = api;
}

export { api };
