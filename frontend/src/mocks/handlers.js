// src/mocks/handlers.js
import { http, HttpResponse } from "msw";

// The API_URL is either from process.env or defaults to http://localhost:3000
const apiUrl = "http://localhost:3000";

// Define the default successful response for the /api/chat endpoint
export const handlers = [
  http.post(`${apiUrl}/api/chat`, async ({ request }) => {
    const { messages, model } = await request.json();

    // Simple validation
    if (!messages || messages.length === 0) {
      return HttpResponse.json(
        { detail: "Messages array is required" },
        { status: 400 },
      );
    }

    const lastUserMessage = messages[messages.length - 1].content;

    return HttpResponse.json(
      {
        // Mock the message based on the input and model for verification
        message: `Mock reply to: "${lastUserMessage}" using model ${model}.`,
        usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
      },
      { status: 200 },
    );
  }),
];
