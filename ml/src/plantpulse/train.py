from pathlib import Path
import json, joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import RobustScaler
from .features import engineer_frame

ROOT=Path(__file__).resolve().parents[2]
CONFIG=json.loads((ROOT/"config.json").read_text())
DATA=ROOT/"data"; MODELS=ROOT/"models"

def main():
    for eq,spec in CONFIG["models"].items():
        raw=pd.read_csv(DATA/f"{eq}_train.csv")
        raw=raw.loc[raw.label==0].copy()
        engineered=engineer_frame(raw[spec["features"]],eq)
        feature_names=list(engineered.columns)
        prep=Pipeline([("imputer",SimpleImputer(strategy="median")),("scaler",RobustScaler())])
        x=prep.fit_transform(engineered)
        model=IsolationForest(
            n_estimators=500,
            max_samples=min(4096,len(x)),
            max_features=1.0,
            contamination="auto",
            bootstrap=False,
            random_state=42,
            n_jobs=-1
        )
        model.fit(x)

        # Calibrate a conservative threshold using only normal validation data.
        val=pd.read_csv(DATA/f"{eq}_validation.csv")
        val=val.loc[val.label==0]
        val_x=engineer_frame(val[spec["features"]],eq)
        scores=-model.decision_function(prep.transform(val_x))
        q=float(CONFIG["validation_anomaly_threshold_quantile"])
        threshold=float(np.quantile(scores,q))

        folder=MODELS/eq; folder.mkdir(parents=True,exist_ok=True)
        joblib.dump(prep,folder/"preprocessor.joblib")
        joblib.dump(model,folder/"isolation_forest.joblib")
        (folder/"threshold.json").write_text(json.dumps({
            "anomaly_score_threshold":threshold,"quantile":q,
            "normal_validation_false_positive_target":1-q
        },indent=2))
        (folder/"metadata.json").write_text(json.dumps({
            "equipment_type":eq.upper(),"raw_features":spec["features"],
            "engineered_features":feature_names,"algorithm":"IsolationForest",
            "n_estimators":500,"training_normal_rows":int(len(raw)),
            "validation_normal_rows":int(len(val)),"threshold_quantile":q,
            "synthetic_data":True
        },indent=2))
        print(f"{eq}: trained on {len(raw)} normal rows, {len(feature_names)} features, threshold={threshold:.6f}")
if __name__=="__main__": main()
