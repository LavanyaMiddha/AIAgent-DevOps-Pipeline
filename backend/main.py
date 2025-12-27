import os
import json
from typing import List, Optional, Dict
import time
from collections import defaultdict
from prometheus_client import REGISTRY, Counter, Histogram
import openai
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from prometheus_fastapi_instrumentator import Instrumentator
from starlette.middleware.base import BaseHTTPMiddleware

load_dotenv()


openai.api_key = os.getenv("OPENAI_API_KEY")

# ---------------- Prometheus Metrics ----------------

# Backend metrics
OPENAI_LATENCY = Histogram(
    "openai_latency_seconds",
    "Time spent waiting for OpenAI API",
    buckets=(0.05, 0.1, 0.25, 0.5, 1, 2, 5),
)

TOTAL_TOKENS = Counter("openai_total_tokens", "Total tokens used")
OPENAI_PROMPT_TOKENS = Counter("openai_prompt_tokens_total", "Total prompt tokens used")
OPENAI_COMPLETION_TOKENS = Counter(
    "openai_completion_tokens_total", "Total completion tokens used"
)
OPENAI_TOTAL_COST = Counter("openai_total_cost_usd", "Estimated OpenAI cost in USD")

RESPONSE_TIME = Histogram(
    "api_response_time_seconds",
    "Total API request handling time",
    buckets=(0.1, 0.5, 1, 2, 5, 10),
)

BACKEND_ERRORS = Counter("backend_errors_total", "Total backend errors")
API_SUCCESS = Counter("api_success_total", "Total successful API requests")
API_FAILURE = Counter("api_failure_total", "Total failed API requests")

# Frontend metrics
FRONTEND_TOTAL_MESSAGES = Counter(
    "frontend_total_messages", "Total messages sent from frontend"
)


FRONTEND_API_RESPONSE_TIME = Histogram(
    "frontend_api_response_time_seconds",
    "Frontend API response time in seconds",
    buckets=(0.1, 0.5, 1, 2, 5, 10),
)

FRONTEND_API_ERRORS = Counter(
    "frontend_api_errors_total", "Total API errors from frontend"
)

FRONTEND_MESSAGE_SIZE = Histogram(
    "frontend_message_size_bytes",
    "Size of messages sent from frontend",
    buckets=(50, 100, 250, 500, 1000, 2000),
)

# ---------------- Rate Limiting ----------------


class RateLimiter:
    def __init__(self, requests_per_minute: int = 60):
        self.requests_per_minute = requests_per_minute
        self.requests: Dict[str, List[float]] = defaultdict(list)

    def is_allowed(self, client_ip: str) -> bool:
        now = time.time()
        minute_ago = now - 60

        # Clean old requests
        self.requests[client_ip] = [
            req_time for req_time in self.requests[client_ip] if req_time > minute_ago
        ]

        # Check if under limit
        if len(self.requests[client_ip]) >= self.requests_per_minute:
            return False

        # Add current request
        self.requests[client_ip].append(now)
        return True


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, requests_per_minute: int = 60):
        super().__init__(app)
        self.rate_limiter = RateLimiter(requests_per_minute)

    async def dispatch(self, request: Request, call_next):
        # Get client IP
        client_ip = request.client.host

        # Check rate limit for API endpoints only
        if request.url.path.startswith("/api/"):
            if not self.rate_limiter.is_allowed(client_ip):
                return Response(
                    content="Rate limit exceeded. Too many requests.",
                    status_code=429,
                    headers={"Retry-After": "60"},
                )

        response = await call_next(request)
        return response


# ---------------- Domain Configuration ----------------


# Load configuration from JSON file
def load_config():
    config_path = os.path.join(os.path.dirname(__file__), "config.json")
    with open(config_path, "r") as f:
        config = json.load(f)

    active_config_name = config["active_config"]
    active_config = config["available_configs"][active_config_name]

    return {
        "model": active_config["model"],
        "prompt": active_config["prompt"],
        "temperature": config["settings"]["temperature"],
        "max_tokens": config["settings"]["max_tokens"],
    }


# Load application configuration
app_config = load_config()
APPLICATION_MODEL = app_config["model"]
APPLICATION_PROMPT = app_config["prompt"]
APPLICATION_TEMPERATURE = app_config["temperature"]
APPLICATION_MAX_TOKENS = app_config["max_tokens"]

# ---------------- FastAPI Setup ----------------

app = FastAPI()

# Add rate limiting middleware (before other middleware)
app.add_middleware(RateLimitMiddleware, requests_per_minute=60)

Instrumentator(
    should_group_status_codes=False,
    should_ignore_untemplated=True,
    registry=REGISTRY,  # <-- forces use of global default registry
).instrument(app).expose(app)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- Pydantic Models ----------------


class FrontendMetrics(BaseModel):
    total_messages: Optional[int] = 0
    api_response_time_seconds: Optional[float] = 0.0
    api_errors: Optional[int] = 0
    average_message_size: Optional[float] = 0.0  # optional


class Message(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    messages: List[Message]
    # No model/domain selection - application uses single configuration


class ChatResponse(BaseModel):
    message: str
    usage: Optional[dict] = None


# ---------------- Frontend Metrics Endpoint ----------------


@app.post("/api/frontend-metrics")
async def frontend_metrics(metrics: FrontendMetrics):
    try:
        if metrics.total_messages and metrics.total_messages > 0:
            FRONTEND_TOTAL_MESSAGES.inc(metrics.total_messages)
        if metrics.api_response_time_seconds and metrics.api_response_time_seconds > 0:
            FRONTEND_API_RESPONSE_TIME.observe(metrics.api_response_time_seconds)
        if metrics.api_errors and metrics.api_errors > 0:
            FRONTEND_API_ERRORS.inc(metrics.api_errors)
        if metrics.average_message_size and metrics.average_message_size > 0:
            FRONTEND_MESSAGE_SIZE.observe(metrics.average_message_size)

        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Failed to record metrics: {str(e)}"
        )


# ---------------- Chat Endpoint ----------------


@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    start = time.time()
    try:
        # Use application-wide configuration
        messages = [{"role": "system", "content": APPLICATION_PROMPT}]
        messages.extend(
            [{"role": msg.role, "content": msg.content} for msg in request.messages]
        )

        openai_start = time.time()
        completion = await openai.ChatCompletion.acreate(
            model=APPLICATION_MODEL,
            messages=messages,
            temperature=APPLICATION_TEMPERATURE,
            max_tokens=APPLICATION_MAX_TOKENS,
        )
        OPENAI_LATENCY.observe(time.time() - openai_start)

        usage = completion.get("usage", {})
        prompt_tokens = usage.get("prompt_tokens", 0)
        completion_tokens = usage.get("completion_tokens", 0)
        total_tokens = usage.get("total_tokens", 0)

        # Record token metrics
        OPENAI_PROMPT_TOKENS.inc(prompt_tokens)
        OPENAI_COMPLETION_TOKENS.inc(completion_tokens)
        TOTAL_TOKENS.inc(total_tokens)

        # Estimate cost (update with your model's pricing per 1k tokens)
        cost_usd = (prompt_tokens * 0.03 + completion_tokens * 0.06) / 1000
        OPENAI_TOTAL_COST.inc(cost_usd)

        # Backend success
        API_SUCCESS.inc()

        return ChatResponse(message=completion.choices[0].message.content, usage=usage)

    except openai.error.OpenAIError as e:
        BACKEND_ERRORS.inc()
        API_FAILURE.inc()
        raise HTTPException(status_code=502, detail=f"OpenAI API error: {str(e)}")
    except Exception as e:
        BACKEND_ERRORS.inc()
        API_FAILURE.inc()
        raise HTTPException(status_code=500, detail=f"Internal error: {str(e)}")
    finally:
        RESPONSE_TIME.observe(time.time() - start)


# ---------------- Health Endpoint ----------------


@app.get("/api/health")
async def health():
    return {"status": "ok", "backend": "canary"}


# ---------------- Run Server ----------------

if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", 3000))
    uvicorn.run(app, host="0.0.0.0", port=port)
