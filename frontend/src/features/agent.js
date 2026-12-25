const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const request = async (path, options = {}) => {
  const res = await fetch(`${API_URL}/api/agent${path}`, {
    credentials: "include",
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
};

export const createAgent = async ({ name, knowledgeBase, instructions, tools }) => {
    try {
        return await request("/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ name, knowledgeBase, instructions, tools }),
        });
    } catch (error) {
        console.log(error);
        return error;
    }
};

export const getAllAgent = async () => {
    try {
        return await request("/all");
    } catch (error) {
        console.log(error);
        throw error;
    }
};

export const getAgentById = async (id) => {
    try {
        return await request(`/${id}`);
    } catch (error) {
        console.log(error);
        throw error;
    }
};

export const deleteAgent = async (id) => {
    try {
        return await request(`/${id}`, {
            method: "DELETE",
        });
    } catch (error) {
        console.log(error);
        throw error;
    }
};
