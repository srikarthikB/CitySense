from pathlib import Path
import logging
import xgboost as xgb

MODEL_PATH = Path(__file__).parent.parent / "models" / "citysense_final_model.json"
logger = logging.getLogger(__name__)

model = None

def get_model():
    global model

    if model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")

        model_size_mb = MODEL_PATH.stat().st_size / (1024 * 1024)
        logger.info("Loading XGBoost model (%.2f MB)", model_size_mb)

        model = xgb.Booster()
        model.load_model(MODEL_PATH)

        logger.info("XGBoost model loaded")

    return model

def predict_probability(features):
    dmatrix = xgb.DMatrix(features, enable_categorical=True)
    probability = get_model().predict(dmatrix)[0]
    return float(probability)
