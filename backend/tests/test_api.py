from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_root_returns_ok(client):
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {"message": "CitySense API is running"}


def test_ready_returns_503_when_resources_are_unloaded(client, monkeypatch):
    from app import features, geography, model

    monkeypatch.setattr(model, "is_model_ready", lambda: False)
    monkeypatch.setattr(features, "are_lookups_ready", lambda: False)

    def unloaded_borough_cache():
        raise AssertionError("readiness must not load borough data")

    unloaded_borough_cache.cache_info = lambda: SimpleNamespace(currsize=0)
    monkeypatch.setattr(geography, "load_borough_features", unloaded_borough_cache)

    response = client.get("/ready")

    assert response.status_code == 503
    assert response.json() == {"detail": "Prediction resources are not ready"}


def test_ready_returns_200_when_resources_are_ready(client, monkeypatch):
    from app import features, geography, model

    monkeypatch.setattr(model, "is_model_ready", lambda: True)
    monkeypatch.setattr(features, "are_lookups_ready", lambda: True)

    def loaded_borough_cache():
        return [{"properties": {"boroname": "The Bronx"}}]

    loaded_borough_cache.cache_info = lambda: SimpleNamespace(currsize=1)
    monkeypatch.setattr(geography, "load_borough_features", loaded_borough_cache)

    response = client.get("/ready")

    assert response.status_code == 200
    assert response.json() == {"status": "ready"}


def test_predict_returns_prediction_for_valid_request(client, monkeypatch):
    import app.main as main_module

    monkeypatch.setattr(main_module, "get_borough_at_point", lambda lat, lon: "The Bronx")
    monkeypatch.setattr(main_module, "create_inference_row", lambda *args: object())
    monkeypatch.setattr(main_module, "predict_probability", lambda features: 0.15)

    response = client.post(
        "/predict",
        json={
            "latitude": 40.85,
            "longitude": -73.88,
            "date": "2025-06-15",
            "hour": 12,
        },
    )

    assert response.status_code == 200
    assert response.json() == {"probability": 0.15, "risk_level": "Medium"}


@pytest.mark.parametrize(
    "overrides",
    [
        {"latitude": 91},
        {"longitude": -181},
        {"date": "not-a-date"},
        {"hour": 24},
    ],
)
def test_predict_rejects_invalid_request_fields(client, overrides):
    payload = {
        "latitude": 40.85,
        "longitude": -73.88,
        "date": "2025-06-15",
        "hour": 12,
    }
    payload.update(overrides)

    response = client.post("/predict", json=payload)

    assert response.status_code == 422


def test_predict_rejects_valid_coordinates_outside_supported_boroughs(client, monkeypatch):
    import app.main as main_module

    monkeypatch.setattr(main_module, "get_borough_at_point", lambda lat, lon: None)

    response = client.post(
        "/predict",
        json={
            "latitude": 40.7,
            "longitude": -73.9,
            "date": "2025-06-15",
            "hour": 12,
        },
    )

    assert response.status_code == 400
    assert response.json() == {
        "detail": "Location is outside the supported NYC boroughs"
    }
