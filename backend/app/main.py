from fastapi import FastAPI, HTTPException
from app import features as feature_resources
from app import geography, model as model_resources
from app.features import create_inference_row
from app.geography import get_borough_at_point
from app.model import predict_probability
from app.schemas import PredictionRequest, PredictionResponse
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="CitySense API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "CitySense API is running"}

@app.get("/ready")
def readiness():
    """Report whether prediction resources have already loaded successfully."""
    try:
        model_is_usable = model_resources.is_model_ready()
        lookups_are_usable = feature_resources.are_lookups_ready()
        boroughs_are_loaded = (
            geography.load_borough_features.cache_info().currsize > 0
            and bool(geography.load_borough_features())
        )
    except Exception:
        model_is_usable = False
        lookups_are_usable = False
        boroughs_are_loaded = False

    if not (model_is_usable and lookups_are_usable and boroughs_are_loaded):
        raise HTTPException(
            status_code=503,
            detail="Prediction resources are not ready",
        )

    return {"status": "ready"}

@app.post("/predict", response_model=PredictionResponse)
def predict(request: PredictionRequest):
    if not get_borough_at_point(request.latitude, request.longitude):
        raise HTTPException(status_code=400, detail="Location is outside the supported NYC boroughs")
    features = create_inference_row(
        request.latitude,
        request.longitude,
        request.date,
        request.hour
    )
    probability = predict_probability(features)
    if probability < 0.10:
        risk_level = "Low"
    elif probability <= 0.20:
        risk_level = "Medium"
    else:
        risk_level = "High"
    return PredictionResponse(
        probability=probability,
        risk_level=risk_level
    )
