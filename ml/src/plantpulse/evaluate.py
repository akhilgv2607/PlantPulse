from pathlib import Path
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import classification_report, confusion_matrix, precision_recall_fscore_support
from .features import engineer_frame

ROOT = Path(__file__).resolve().parents[2]
CONFIG = json.loads((ROOT / "config.json").read_text())


def main():
    report = {}
    for eq, spec in CONFIG["models"].items():
        folder = ROOT / "models" / eq
        prep = joblib.load(folder / "preprocessor.joblib")
        model = joblib.load(folder / "isolation_forest.joblib")
        threshold = json.loads((folder / "threshold.json").read_text())["anomaly_score_threshold"]

        df = pd.read_csv(ROOT / "data" / f"{eq}_test.csv")
        engineered = engineer_frame(df[spec["features"]], eq)
        scores = -model.decision_function(prep.transform(engineered))
        pred = (scores >= threshold).astype(int)
        y = df.label.astype(int).to_numpy()

        p, r, f, _ = precision_recall_fscore_support(y, pred, average="binary", zero_division=0)
        cm = confusion_matrix(y, pred, labels=[0, 1])
        report[eq] = {
            "test_rows": len(df),
            "actual_anomalies": int(y.sum()),
            "predicted_anomalies": int(pred.sum()),
            "precision": float(p),
            "recall": float(r),
            "f1_score": float(f),
            "confusion_matrix_labels": ["normal", "anomaly"],
            "confusion_matrix": cm.tolist(),
            "classification_report": classification_report(
                y, pred, labels=[0, 1], target_names=["normal", "anomaly"],
                zero_division=0, output_dict=True
            )
        }
        print(f"\n{eq}\nPrecision={p:.4f} Recall={r:.4f} F1={f:.4f}")
        print("Confusion matrix [[TN, FP], [FN, TP]]:")
        print(cm)

    out = ROOT / "reports"
    out.mkdir(exist_ok=True)
    (out / "evaluation.json").write_text(json.dumps(report, indent=2))
    print(f"\nSaved {out / 'evaluation.json'}")


if __name__ == "__main__":
    main()
