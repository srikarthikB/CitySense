from pathlib import Path
import logging
from threading import Lock
import xgboost as xgb

MODEL_PATH = Path(__file__).parent.parent / "models" / "citysense_final_model.json"
logger = logging.getLogger(__name__)

model = None
_model_lock = Lock()

def get_model():
    global model

    if model is None:
        with _model_lock:
            if model is None:
                if not MODEL_PATH.exists():
                    raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")

                model_size_mb = MODEL_PATH.stat().st_size / (1024 * 1024)
                logger.info("Loading XGBoost model (%.2f MB)", model_size_mb)

                loaded_model = xgb.Booster()
                loaded_model.load_model(MODEL_PATH)
                model = loaded_model

                logger.info("XGBoost model loaded")

    return model

def is_model_ready():
    """Check the loaded model without triggering lazy initialization."""
    with _model_lock:
        if model is None:
            return False
        try:
            return model.num_features() > 0 and model.num_boosted_rounds() > 0
        except Exception:
            return False

def predict_probability(features):
    dmatrix = xgb.DMatrix(features, enable_categorical=True)
    probability = get_model().predict(dmatrix)[0]
    return float(probability)
