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

    const data = await res.json();
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

export const agentChat = async (message, agent) => {
  try {
    const res = await fetch(`${API_URL}/api/chat/agent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ message, agent }),
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};