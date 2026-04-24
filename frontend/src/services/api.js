import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

export const queryAssistant = async (queryText) => {
  const response = await api.post("/query", null, {
    params: { query: queryText },
  });
  return response.data;
};