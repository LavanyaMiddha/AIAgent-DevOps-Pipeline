import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

export async function postChat(messages, model) {
  return axios.post(`${API_URL}/api/chat`, { messages, model });
};

export async function pushFrontendMetrics(metrics) {

  return axios.post(`${API_URL}/api/frontend-metrics`, metrics, {
    headers: { "Content-Type": "application/json" },
  });
};

const api = { postChat, pushFrontendMetrics };

export default api;