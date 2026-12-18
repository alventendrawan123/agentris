"""Pengujian pytest untuk endpoint GET /v1/forecast pada Agentris AI Service (#37 / DS-13)."""

from __future__ import annotations

import sys
from pathlib import Path

import joblib
import pytest
from fastapi.testclient import TestClient

AI_SERVICE_ROOT = Path(__file__).resolve().parents[1]
if str(AI_SERVICE_ROOT) not in sys.path:
    sys.path.insert(0, str(AI_SERVICE_ROOT))

from app.forecast_model import as_forecast_model, wib_tomorrow  # noqa: E402
from app.main import FORECAST_MODEL_PATH, app  # noqa: E402

TEST_API_KEY = "test-internal-forecast-key"


@pytest.fixture()
def client(monkeypatch):
    monkeypatch.setenv("AI_INTERNAL_API_KEY", TEST_API_KEY)
    with TestClient(app) as test_client:
        yield test_client


def test_forecast_valid_date_matches_model_predict(client: TestClient) -> None:
    response = client.get(
        "/v1/forecast",
        params={"tanggal": "2026-11-01"},
        headers={"X-API-Key": TEST_API_KEY},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["tanggal"] == "2026-11-01"
    assert body["hari"] == "Minggu"
    assert body["sumber_data"] == "sintetis"
    assert len(body["predictions"]) == 23
    assert body["total_porsi"] == sum(item["prediksi_porsi"] for item in body["predictions"])
    assert all(isinstance(item["prediksi_porsi"], int) and item["prediksi_porsi"] >= 0 for item in body["predictions"])

    # Cocokkan langsung dengan hasil predict() dari artefak joblib untuk tanggal yang sama.
    direct_model = as_forecast_model(joblib.load(FORECAST_MODEL_PATH))
    expected = direct_model.predict("2026-11-01")
    assert body["predictions"] == expected


def test_forecast_default_uses_wib_tomorrow(client: TestClient) -> None:
    expected_date = wib_tomorrow().isoformat()
    response = client.get("/v1/forecast", headers={"X-API-Key": TEST_API_KEY})
    assert response.status_code == 200
    body = response.json()
    assert body["tanggal"] == expected_date
    assert len(body["predictions"]) == 23


def test_forecast_caches_response_per_date(client: TestClient) -> None:
    first = client.get(
        "/v1/forecast",
        params={"tanggal": "2026-11-02"},
        headers={"X-API-Key": TEST_API_KEY},
    )
    assert first.status_code == 200
    cache_key = (id(app.state.forecast_model), "2026-11-02")
    assert cache_key in app.state.forecast_cache

    second = client.get(
        "/v1/forecast",
        params={"tanggal": "2026-11-02"},
        headers={"X-API-Key": TEST_API_KEY},
    )
    assert second.status_code == 200
    assert second.json() == first.json()


def test_forecast_missing_api_key_returns_401(client: TestClient) -> None:
    response = client.get("/v1/forecast", params={"tanggal": "2026-11-01"})
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHORIZED"


def test_forecast_wrong_api_key_returns_401(client: TestClient) -> None:
    response = client.get(
        "/v1/forecast",
        params={"tanggal": "2026-11-01"},
        headers={"X-API-Key": "kunci-salah"},
    )
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHORIZED"


@pytest.mark.parametrize("bad_date", ["2026-02-30", "18-12-2026", "besok", "", "2026/11/01"])
def test_forecast_invalid_date_returns_422(client: TestClient, bad_date: str) -> None:
    response = client.get(
        "/v1/forecast",
        params={"tanggal": bad_date},
        headers={"X-API-Key": TEST_API_KEY},
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_forecast_model_not_ready_returns_503(client: TestClient) -> None:
    original_model = app.state.forecast_model
    app.state.forecast_model = None
    try:
        response = client.get(
            "/v1/forecast",
            params={"tanggal": "2026-11-01"},
            headers={"X-API-Key": TEST_API_KEY},
        )
        assert response.status_code == 503
        assert response.json()["error"]["code"] == "MODEL_NOT_READY"
    finally:
        app.state.forecast_model = original_model


def test_openapi_documents_forecast_endpoint(client: TestClient) -> None:
    spec = client.get("/openapi.json")
    assert spec.status_code == 200
    schema = spec.json()
    assert "/v1/forecast" in schema["paths"]
    get_op = schema["paths"]["/v1/forecast"]["get"]
    for code in ("200", "401", "422", "503"):
        assert code in get_op["responses"]
    assert "APIKeyHeader" in schema.get("components", {}).get("securitySchemes", {})

    docs = client.get("/docs")
    assert docs.status_code == 200
