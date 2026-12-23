from pathlib import Path
import json, joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from .features import engineer_frame

ROOT=Path(__file__).resolve().parents[2]
CONFIG=json.loads((ROOT/"config.json").read_text())
app=FastAPI(title="PlantPulse AI ML Inference API",version="1.1.0",
            description="Synthetic-data demonstration anomaly detection service.")
ARTIFACTS={}
for eq,spec in CONFIG["models"].items():
    folder=ROOT/"models"/eq
    if all((folder/f).exists() for f in ["preprocessor.joblib","isolation_forest.joblib","threshold.json"]):
        ARTIFACTS[eq.upper()]={"raw_features":spec["features"],
          "preprocessor":joblib.load(folder/"preprocessor.joblib"),
          "model":joblib.load(folder/"isolation_forest.joblib"),
          "threshold":json.loads((folder/"threshold.json").read_text())["anomaly_score_threshold"]}

class PredictionRequest(BaseModel):
    equipment_id: str=Field(...,examples=["CAF_001"])
    equipment_type: str=Field(...,examples=["COMBUSTION_AIR_FAN"])
    readings: dict[str,float]

@app.get("/health")
def health():
    return {"status":"ok","loaded_models":list(ARTIFACTS)}

@app.get("/equipment")
def equipment():
    return {"equipment_types":list(ARTIFACTS)}

@app.post("/predict")
def predict(req:PredictionRequest):
    eq=req.equipment_type.upper()
    if eq not in ARTIFACTS:
        raise HTTPException(status_code=400,detail=f"Unsupported equipment_type: {eq}")
    item=ARTIFACTS[eq]
    missing=[f for f in item["raw_features"] if f not in req.readings]
    extra=[f for f in req.readings if f not in item["raw_features"]]
    if missing or extra:
        raise HTTPException(status_code=422,detail={"missing_features":missing,"unexpected_features":extra,
                                                    "expected_features":item["raw_features"]})
    values=pd.DataFrame([{f:req.readings[f] for f in item["raw_features"]}])
    if not np.isfinite(values.to_numpy(dtype=float)).all():
        raise HTTPException(status_code=422,detail="Sensor readings must be finite numbers.")
    engineered=engineer_frame(values,eq)
    score=float(-item["model"].decision_function(item["preprocessor"].transform(engineered))[0])
    return {"equipment_id":req.equipment_id,"equipment_type":eq,
      "status":"ANOMALY" if score>item["threshold"] else "NORMAL",
      "anomaly_score":score,"threshold":item["threshold"],"model":"IsolationForest",
      "note":"Synthetic demonstration only; not validated on live RINL telemetry."}
