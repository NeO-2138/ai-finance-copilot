"""Tests for the top-level FastAPI app (app/main.py)."""

from fastapi.testclient import TestClient

from app.main import app


def test_health_endpoint_reports_status_and_config_flags():
    client = TestClient(app)

    response = client.get("/api/health")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert isinstance(body["supabaseConfigured"], bool)
    assert isinstance(body["azureAiConfigured"], bool)


def test_cors_headers_present_for_allowed_origin():
    client = TestClient(app)

    response = client.get(
        "/api/health", headers={"Origin": "http://localhost:5173"}
    )

    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
