# PlantPulse AI - Spring Boot backend

A simple Spring Boot + PostgreSQL backend that calls the existing Python FastAPI anomaly detection service.

## Stack

- Java 21
- Spring Boot 3.5.3
- Maven
- Spring Web / Spring Data JPA / Validation
- PostgreSQL
- Python FastAPI ML service (existing project)

## 1. Create the database

In pgAdmin Query Tool or `psql`, run:

```sql
CREATE DATABASE plantpulse;
```

The application creates the three tables on first startup:
- equipment
- sensor_readings
- anomaly_predictions

`spring.jpa.hibernate.ddl-auto=update` is used for this demonstration project.

## 2. Configure PostgreSQL

Open `src/main/resources/application.properties`.

The default local settings are:
- database: plantpulse
- username: postgres
- password: postgres

Change the password to your actual PostgreSQL password. Alternatively set environment variables:
- DB_URL
- DB_USERNAME
- DB_PASSWORD

## 3. Import into Eclipse

1. Extract the ZIP.
2. In Eclipse choose File -> Import -> Maven -> Existing Maven Projects.
3. Browse to the extracted `plantpulse-backend` folder.
4. Select `pom.xml`, then Finish.
5. Right-click project -> Maven -> Update Project.
6. Confirm Eclipse uses JDK 21: Window -> Preferences -> Java -> Installed JREs.
7. Wait for Maven dependencies to download.

## 4. Start services in this order

Terminal 1 - start the existing FastAPI project from its `ml` folder, with its venv activated:

```powershell
python -m uvicorn src.plantpulse.api:app --reload --port 8001
```

Check `http://127.0.0.1:8001/health`.

Terminal 2 - start Spring Boot:
- Run `PlantPulseApplication.java` as Java Application, or
- From the project folder run:

```powershell
mvn spring-boot:run
```

Spring Boot runs on port 8080. On first start it creates tables and inserts three equipment rows.

## 5. API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/equipment` | List equipment |
| POST | `/api/readings` | Submit reading, call ML, save reading and prediction |
| GET | `/api/equipment/{equipmentId}/readings` | Latest 100 readings for equipment |
| GET | `/api/alerts` | Latest anomaly predictions |
| GET | `/api/dashboard/summary` | Counts for dashboard cards |

## 6. Test the full flow

Use Postman:

POST `http://localhost:8080/api/readings`

Combustion air fan example:

```json
{
  "equipmentId": "CAF_001",
  "readings": {
    "inlet_temperature_c": 46.2,
    "static_pressure_kpa": 12.5,
    "vibration_mm_s": 2.1,
    "motor_speed_rpm": 1445.0,
    "airflow_nm3_h": 78500.0,
    "power_consumption_kw": 320.0
  }
}
```

The Spring Boot backend looks up `CAF_001` in PostgreSQL to determine its equipment type, then sends the exact request structure expected by FastAPI:

```json
{
  "equipment_id": "CAF_001",
  "equipment_type": "COMBUSTION_AIR_FAN",
  "readings": {
    "inlet_temperature_c": 46.2,
    "static_pressure_kpa": 12.5,
    "vibration_mm_s": 2.1,
    "motor_speed_rpm": 1445.0,
    "airflow_nm3_h": 78500.0,
    "power_consumption_kw": 320.0
  }
}
```

Expected response shape (the actual status and score depend on the trained model):

```json
{
  "readingId": 1,
  "equipmentId": "CAF_001",
  "equipmentType": "COMBUSTION_AIR_FAN",
  "equipmentName": "Combustion Air Fan",
  "readings": {
    "inlet_temperature_c": 46.2,
    "static_pressure_kpa": 12.5,
    "vibration_mm_s": 2.1,
    "motor_speed_rpm": 1445.0,
    "airflow_nm3_h": 78500.0,
    "power_consumption_kw": 320.0
  },
  "predictionId": 1,
  "status": "NORMAL",
  "anomalyScore": 0.001,
  "threshold": 0.01,
  "model": "IsolationForest",
  "note": "Synthetic demonstration only; not validated on live RINL telemetry."
}
```

Use actual returned values; the sample score and threshold above are placeholders.

Then test:
- GET `http://localhost:8080/api/equipment`
- GET `http://localhost:8080/api/dashboard/summary`
- GET `http://localhost:8080/api/alerts`
- GET `http://localhost:8080/api/equipment/CAF_001/readings`

## 7. Check the database

In pgAdmin:

```sql
SELECT * FROM equipment;
SELECT * FROM sensor_readings ORDER BY recorded_at DESC;
SELECT * FROM anomaly_predictions ORDER BY created_at DESC;
```

## Notes

- The FastAPI request keys and response keys match the uploaded `api.py`.
- The raw sensor keys must exactly match the selected equipment model's configured feature list.
- Equipment type is looked up from PostgreSQL using the equipment ID; the client cannot accidentally request another model for that equipment.
- The backend stores only readings for which FastAPI returns a successful prediction.
- No real-time sensor hardware is required. Use Postman or the synthetic CSV data to demonstrate the workflow.
- This is a demonstration application, not a production industrial safety system.
