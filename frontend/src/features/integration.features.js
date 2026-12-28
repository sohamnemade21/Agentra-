const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const request = async (path, options = {}) => {
    const res = await fetch(`${API_URL}/api/integrations${path}`, {
        credentials: "include",
        ...options,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        throw new Error(data.message || "Request failed");
    }

    return data;
};

export const connectGoogle = () => request("/google/connect");

export const connectInstagram = () => request("/instagram/connect");

export const disconnectGoogle = () => request("/google/disconnect");

export const disconnectInstagram = () => request("/instagram/disconnect");

export const getAllIntegrations = () => request("/all");
