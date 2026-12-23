from pathlib import Path
import json, joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from .features import engineer_frame
import asyncio

from fastapi.middleware.cors import CORSMiddleware
from .simulator import run_simulator

ROOT=Path(__file__).resolve().parents[2]
CONFIG=json.loads((ROOT/"config.json").read_text())
app=FastAPI(title="PlantPulse AI ML Inference API",version="1.1.0",
            description="Synthetic-data demonstration anomaly detection service.")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
ARTIFACTS={}
for eq,spec in CONFIG["models"].items():
    folder=ROOT/"models"/eq
    if all((folder/f).exists() for f in ["preprocessor.joblib","isolation_forest.joblib","threshold.json"]):
        ARTIFACTS[eq.upper()]={"raw_features":spec["features"],
          "preprocessor":joblib.load(folder/"preprocessor.joblib"),
          "model":joblib.load(folder/"isolation_forest.joblib"),
          "threshold":json.loads((folder/"threshold.json").read_text())["anomaly_score_threshold"]}


SIMULATOR_STATE = {
    "running": False,
    "readings_sent": 0,
    "last_reading_at": None,
    "last_error": None,
}

SIMULATOR_TASK = None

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


@app.post("/simulator/start")
async def start_simulator():
    global SIMULATOR_TASK

    if SIMULATOR_TASK is not None and not SIMULATOR_TASK.done():
        return {
            "message": "Simulator is already running",
            "running": True,
        }

    SIMULATOR_STATE["running"] = True
    SIMULATOR_STATE["readings_sent"] = 0
    SIMULATOR_STATE["last_reading_at"] = None
    SIMULATOR_STATE["last_error"] = None

    SIMULATOR_TASK = asyncio.create_task(
        run_simulator(SIMULATOR_STATE)
    )

    return {
        "message": "Telemetry simulator started",
        "running": True,
    }

@app.post("/simulator/stop")
async def stop_simulator():
    global SIMULATOR_TASK

    if SIMULATOR_TASK is not None and not SIMULATOR_TASK.done():
        SIMULATOR_TASK.cancel()

        try:
            await SIMULATOR_TASK
        except asyncio.CancelledError:
            pass

    SIMULATOR_TASK = None
    SIMULATOR_STATE["running"] = False

    return {
        "message": "Telemetry simulator stopped",
        "running": False,
    }

@app.get("/simulator/status")
def simulator_status():
    return SIMULATOR_STATE
