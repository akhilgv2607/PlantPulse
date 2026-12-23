# PlantPulse AI – ML module (V2)

Three equipment-specific Isolation Forest anomaly detectors:
- Combustion air fan
- Reheating furnace
- Cooling fan

## Data disclaimer
All datasets are synthetic. Documented SBM design specifications are used as anchors where available; other normal distributions, relationships and anomaly patterns are simulation assumptions. This is not actual RINL telemetry and does not validate real-world failure detection.

## Project layout
- `data/`: train, validation and test CSVs for each equipment.
- `src/plantpulse/generate_data.py`: reproducible data generator.
- `src/plantpulse/features.py`: shared equipment-specific feature engineering.
- `src/plantpulse/train.py`: trains each Isolation Forest using normal training rows only.
- `src/plantpulse/evaluate.py`: evaluates on labelled synthetic test scenarios.
- `src/plantpulse/api.py`: FastAPI inference service using the same feature engineering.
- `models/`: saved model, preprocessing and threshold artifacts.
- `reports/evaluation.json`: metrics and confusion matrices.

## Windows setup
Use Python 3.10–3.12 in a virtual environment:
```powershell
py -3.11 -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

## Run from the project root
```powershell
# Regenerate data (optional; overwrites the CSVs)
python -m src.plantpulse.generate_data

# Train the three models
python -m src.plantpulse.train

# Evaluate
python -m src.plantpulse.evaluate

# Start ML API after training
uvicorn src.plantpulse.api:app --reload --host 127.0.0.1 --port 8001
```
Swagger: http://127.0.0.1:8001/docs

## Prediction payloads
The API expects `equipment_id`, `equipment_type`, and a `readings` object containing exactly the raw features for that equipment. See the previous API examples or the feature lists in `config.json`.

## Model design
- One Isolation Forest per equipment type; shared training/evaluation code.
- 500 trees per model.
- Feature engineering adds equipment-specific relationships and deviations from documented design reference points.
- RobustScaler and median imputation are fitted on normal training data.
- Threshold is calibrated using the 97.5th percentile of anomaly scores from normal validation data.
- Test labels are used only for evaluation, never training.
- A higher anomaly score means more anomalous.

## Important evaluation limitation
The test anomalies are deliberately injected synthetic scenarios. Metrics measure how well the models detect those particular simulated patterns. They are not evidence of performance on real industrial faults. Before industrial use, validate sensor placement/units and operating modes with domain engineers, use approved historical telemetry, and run in advisory/shadow mode. Never use this demonstration to control or shut down equipment.
