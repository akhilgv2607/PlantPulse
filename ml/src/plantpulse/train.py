from pathlib import Path
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import RobustScaler
from sklearn.metrics import precision_recall_curve
from .features import engineer_frame

ROOT = Path(__file__).resolve().parents[2]
CONFIG = json.loads((ROOT / "config.json").read_text())
DATA = ROOT / "data"
MODELS = ROOT / "models"


def choose_threshold(y_true, scores):
    """Choose the threshold with best validation F1; test data is never used here."""
    precision, recall, thresholds = precision_recall_curve(y_true, scores)
    if len(thresholds) == 0:
        return float(np.max(scores)), 0.0, 0.0, 0.0

    f1 = 2 * precision[:-1] * recall[:-1] / (precision[:-1] + recall[:-1] + 1e-12)
    best = int(np.nanargmax(f1))
    return float(thresholds[best]), float(precision[best]), float(recall[best]), float(f1[best])


def main():
    for eq, spec in CONFIG["models"].items():
        raw = pd.read_csv(DATA / f"{eq}_train.csv")
        raw = raw.loc[raw.label == 0].copy()
        engineered = engineer_frame(raw[spec["features"]], eq)

        prep = Pipeline([
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", RobustScaler())
        ])
        x = prep.fit_transform(engineered)

        model = IsolationForest(
            n_estimators=300,
            max_samples=min(4096, len(x)),
            max_features=1.0,
            contamination="auto",
            random_state=42,
            n_jobs=-1
        )
        model.fit(x)

        # Validation contains labelled normal and synthetic anomalous examples.
        val = pd.read_csv(DATA / f"{eq}_validation.csv")
        val_x = engineer_frame(val[spec["features"]], eq)
        val_scores = -model.decision_function(prep.transform(val_x))
        threshold, val_p, val_r, val_f1 = choose_threshold(
            val["label"].astype(int).to_numpy(), val_scores
        )

        folder = MODELS / eq
        folder.mkdir(parents=True, exist_ok=True)
        joblib.dump(prep, folder / "preprocessor.joblib")
        joblib.dump(model, folder / "isolation_forest.joblib")
        (folder / "threshold.json").write_text(json.dumps({
            "anomaly_score_threshold": threshold,
            "selection": "best F1 on labelled synthetic validation data",
            "validation_precision": val_p,
            "validation_recall": val_r,
            "validation_f1": val_f1
        }, indent=2))
        (folder / "metadata.json").write_text(json.dumps({
            "equipment_type": eq.upper(),
            "raw_features": spec["features"],
            "engineered_features": list(engineered.columns),
            "algorithm": "IsolationForest",
            "n_estimators": 300,
            "training_normal_rows": int(len(raw)),
            "validation_rows": int(len(val)),
            "threshold_selection": "labelled validation F1",
            "synthetic_data": True
        }, indent=2))
        print(f"{eq}: trained; validation P={val_p:.3f} R={val_r:.3f} F1={val_f1:.3f}; threshold={threshold:.6f}")


if __name__ == "__main__":
    main()
