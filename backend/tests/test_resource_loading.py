from concurrent.futures import ThreadPoolExecutor
from threading import Event
from types import SimpleNamespace
import time

import pandas as pd
import pytest

from app import features, model


@pytest.fixture(autouse=True)
def unloaded_resources(monkeypatch):
    monkeypatch.setattr(model, "model", None)
    for name in (
        "grid_lookup",
        "grid_history",
        "grid_hour_history",
        "grid_day_history",
        "grid_time_history",
        "grid_weekend_history",
        "GRID_CATEGORIES",
    ):
        monkeypatch.setattr(features, name, None)


def test_model_initialization_is_shared_by_concurrent_callers(monkeypatch):
    load_started = Event()
    allow_load_to_finish = Event()
    constructor_calls = []

    class FakeBooster:
        def __init__(self):
            constructor_calls.append(1)
            self.loaded = False

        def load_model(self, path):
            load_started.set()
            assert allow_load_to_finish.wait(timeout=3)
            self.loaded = True

        def num_features(self):
            return 3 if self.loaded else 0

        def num_boosted_rounds(self):
            return 2 if self.loaded else 0

    model_path = SimpleNamespace(
        exists=lambda: True,
        stat=lambda: SimpleNamespace(st_size=1024),
    )
    monkeypatch.setattr(model, "MODEL_PATH", model_path)
    monkeypatch.setattr(model.xgb, "Booster", FakeBooster)

    with ThreadPoolExecutor(max_workers=2) as executor:
        first = executor.submit(model.get_model)
        assert load_started.wait(timeout=2)

        second_started = Event()

        def get_model_from_second_thread():
            second_started.set()
            return model.get_model()

        second = executor.submit(get_model_from_second_thread)
        try:
            assert second_started.wait(timeout=2)
            time.sleep(0.05)
            assert not second.done()
        finally:
            allow_load_to_finish.set()

        first_result = first.result(timeout=2)
        second_result = second.result(timeout=2)

    assert first_result is second_result
    assert len(constructor_calls) == 1
    assert model.is_model_ready()


def test_failed_model_initialization_does_not_publish_model(monkeypatch):
    class FailingBooster:
        def load_model(self, path):
            raise RuntimeError("simulated model load failure")

    model_path = SimpleNamespace(
        exists=lambda: True,
        stat=lambda: SimpleNamespace(st_size=1024),
    )
    monkeypatch.setattr(model, "MODEL_PATH", model_path)
    monkeypatch.setattr(model.xgb, "Booster", FailingBooster)

    with pytest.raises(RuntimeError, match="simulated model load failure"):
        model.get_model()

    assert model.model is None
    assert not model.is_model_ready()


def test_lookup_initialization_is_shared_by_concurrent_callers(monkeypatch):
    load_started = Event()
    allow_load_to_finish = Event()
    load_calls = []
    grid = pd.DataFrame(
        {"grid_id": [1], "lat_grid": [40.7], "lon_grid": [-74.0]}
    )
    histories = (
        {1: 1},
        {(1, 12): 1},
        {(1, 6): 1},
        {(1, "Afternoon"): 1},
        {(1, 1): 1},
    )

    class DummyFile:
        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

    def fake_pickle_load(_file):
        load_calls.append(1)
        if len(load_calls) == 1:
            load_started.set()
            assert allow_load_to_finish.wait(timeout=3)
            return grid
        return histories

    monkeypatch.setattr("builtins.open", lambda *args, **kwargs: DummyFile())
    monkeypatch.setattr(features.pickle, "load", fake_pickle_load)

    with ThreadPoolExecutor(max_workers=2) as executor:
        first = executor.submit(features.load_lookups)
        assert load_started.wait(timeout=2)

        second_started = Event()

        def load_from_second_thread():
            second_started.set()
            return features.load_lookups()

        second = executor.submit(load_from_second_thread)
        try:
            assert second_started.wait(timeout=2)
            time.sleep(0.05)
            assert not second.done()
        finally:
            allow_load_to_finish.set()

        first.result(timeout=2)
        second.result(timeout=2)

    assert len(load_calls) == 2
    assert features.are_lookups_ready()
    row = features.create_inference_row(40.7, -74.0, "2025-01-01", 12)
    assert row.shape == (1, 14)


def test_failed_lookup_initialization_does_not_publish_partial_state(monkeypatch):
    grid = pd.DataFrame(
        {"grid_id": [1], "lat_grid": [40.7], "lon_grid": [-74.0]}
    )

    class DummyFile:
        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

    monkeypatch.setattr("builtins.open", lambda *args, **kwargs: DummyFile())
    # Fail on the historical file after the grid artifact was read.
    calls = []

    def fail_after_grid(_file):
        calls.append(1)
        if len(calls) == 1:
            return grid
        raise RuntimeError("simulated lookup load failure")

    monkeypatch.setattr(features.pickle, "load", fail_after_grid)

    with pytest.raises(RuntimeError, match="simulated lookup load failure"):
        features.load_lookups()

    assert features.grid_lookup is None
    assert all(
        value is None
        for value in (
            features.grid_history,
            features.grid_hour_history,
            features.grid_day_history,
            features.grid_time_history,
            features.grid_weekend_history,
            features.GRID_CATEGORIES,
        )
    )
    assert not features.are_lookups_ready()
