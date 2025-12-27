// src/Metrics.js
// Browser-safe metrics collector and reporter

const metrics = {
  total_messages: 0,
  api_errors: 0,
  response_times: [], // store individual response times to compute avg if desired
  message_sizes: [], // store individual message sizes
};

/**
 * Record one message sent from frontend
 */
export function recordMessage(messageContent = "") {
  metrics.total_messages += 1;
   if (messageContent && typeof messageContent === "string") {
    metrics.message_sizes.push(messageContent.length);
  }
}

/**
 * Record an API error
 */
export function recordError() {
  metrics.api_errors += 1;
}

/**
 * Record a response time (seconds)
 * @param {number} seconds
 */
export function recordResponseTime(seconds) {
  if (typeof seconds === "number" && Number.isFinite(seconds) && seconds >= 0) {
    metrics.response_times.push(seconds);
  }
}

/**
 * Get aggregated payload to send to backend.
 * You can change aggregation if you prefer sum / buckets etc.
 */
function getPayload() {
  const sum = metrics.response_times.reduce((a, b) => a + b, 0);
  const avg = metrics.response_times.length ? sum / metrics.response_times.length : 0;

  const sumSizes = metrics.message_sizes.reduce((a, b) => a + b, 0);
  const avgMessageSize = metrics.message_sizes.length ? sumSizes / metrics.message_sizes.length : 0;

  return {
    total_messages: metrics.total_messages,
    api_response_time_seconds: avg,
    api_errors: metrics.api_errors,
    average_message_size: avgMessageSize, 
    min_response_time_seconds: metrics.response_times.length ? Math.min(...metrics.response_times) : 0,
    max_response_time_seconds: metrics.response_times.length ? Math.max(...metrics.response_times) : 0,
  };
}

/**
 * Send current metrics to backend endpoint.
 * Backend will increment Prometheus metrics accordingly.
 * @param {string} endpoint - e.g., "/api/frontend-metrics"
 * @param {boolean} resetAfterPush - reset client-side counters if true
 */
export async function pushMetrics(endpoint = "/api/frontend-metrics", resetAfterPush = false) {
  try {
    const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";
    const url = API_URL ? `${API_URL.replace(/\/$/, "")}${endpoint}` : endpoint;

    const payload = getPayload();

    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (resetAfterPush) {
      metrics.total_messages = 0;
      metrics.api_errors = 0;
      metrics.response_times = [];
      metrics.message_sizes = [];
    }
  } catch (err) {
    console.error("Failed to push frontend metrics:", err);
  }
}

/**
 * Optional helper: returns raw metrics (for UI/debug)
 */
export function getMetricsSnapshot() {
  return { ...metrics };
}

export function resetMetrics() {
  metrics.total_messages = 0;
  metrics.api_errors = 0;
  metrics.response_times = [];
  metrics.message_sizes = [];
}