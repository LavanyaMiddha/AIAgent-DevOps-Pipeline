import pytest
import sys
import os
from unittest.mock import patch, AsyncMock, MagicMock
from openai.error import OpenAIError
from types import SimpleNamespace

sys.path.append(os.path.dirname(os.path.abspath(__file__)) + "/..")

from httpx import AsyncClient, ASGITransport
from backend.main import app


# --- Fixture --- #
@pytest.fixture
async def async_client():
    """Provides an asynchronous test client for the FastAPI app using httpx."""
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as client:
        yield client


# --- Helper Mock Function --- #
def create_mock_completion(content: str, model: str = "gpt-3.5-turbo"):
    choices = [SimpleNamespace(message=SimpleNamespace(content=content))]
    usage = {"prompt_tokens": 10, "completion_tokens": 10, "total_tokens": 20}
    return SimpleNamespace(
        choices=choices, usage=usage, get=lambda key, default=None: usage
    )


# ----------------------------------------------------------------------
# 1. Successful Integration Test (FastAPI -> Mocked OpenAI)
# ----------------------------------------------------------------------
@pytest.mark.asyncio
async def test_chat_successful_response(async_client):
    expected_message = "FastAPI proxy successful."
    mock_response = create_mock_completion(expected_message)

    mock_openai_call = AsyncMock(return_value=mock_response)
    with patch("backend.main.openai.ChatCompletion.acreate", mock_openai_call):
        test_messages = [
            {"role": "system", "content": "You are a test bot."},
            {"role": "user", "content": "Hello."},
        ]

        response = await async_client.post(
            "/api/chat", json={"messages": test_messages, "model": "gpt-4"}
        )

        assert response.status_code == 200
        response_data = response.json()
        assert response_data["message"] == expected_message
        mock_openai_call.assert_called_once()


# ----------------------------------------------------------------------
# 2. Error Handling Test (FastAPI -> OpenAI Failure)
# ----------------------------------------------------------------------
@pytest.mark.asyncio
async def test_chat_openai_failure(async_client):
    mock_exception = OpenAIError("AuthenticationError: Invalid API Key.")
    mock_openai_call = AsyncMock(side_effect=mock_exception)

    with patch("backend.main.openai.ChatCompletion.acreate", mock_openai_call):
        response = await async_client.post(
            "/api/chat",
            json={
                "messages": [{"role": "user", "content": "Test."}],
                "model": "gpt-3.5-turbo",
            },
        )

        assert response.status_code == 502
        response_data = response.json()
        expected_detail = f"OpenAI API error: {str(mock_exception)}"
        assert expected_detail in response_data["detail"]
        mock_openai_call.assert_called_once()


# ----------------------------------------------------------------------
# 3. Simple Health Check Test
# ----------------------------------------------------------------------
@pytest.mark.asyncio
async def test_health_check(async_client):
    response = await async_client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "backend": "canary"}
