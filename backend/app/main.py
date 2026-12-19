from fastapi import FastAPI, HTTPException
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
