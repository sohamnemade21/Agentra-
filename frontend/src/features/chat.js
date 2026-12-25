const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const chat = async (message) => {
  try {
    const res = await fetch(`${API_URL}/api/chat/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ message }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.message || "Request failed");
    }

    return data;
  } catch (error) {
    console.log(error)
    return(error)
  }
};
