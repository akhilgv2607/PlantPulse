
import asyncio
import json
import math
import random
import urllib.error
import urllib.request
from datetime import datetime, timezone

SPRING_BOOT_URL = "http://127.0.0.1:8080/api/readings"
INTERVAL_SECONDS = 7

EQUIPMENT = [
    {
        "id": "CAF_001",
        "type": "COMBUSTION_AIR_FAN",
        "name": "Combustion Air Fan",
    },
    {
        "id": "RF_001",
        "type": "REHEATING_FURNACE",
        "name": "Reheating Furnace",
    },
    {
        "id": "CF_001",
        "type": "COOLING_FAN",
        "name": "Cooling Fan",
    },
]

def generate_readings(equipment_type, cycle):
    """Generate synthetic sensor readings with gradual variations."""

    t = cycle

    if equipment_type == "COMBUSTION_AIR_FAN":
        readings = {
            "inlet_temperature_c": 45 + 1.2 * math.sin(t / 5) + random.uniform(-0.4, 0.4),
            "static_pressure_kpa": 12 + 0.4 * math.sin(t / 4) + random.uniform(-0.15, 0.15),
            "vibration_mm_s": 1.5 + random.uniform(-0.15, 0.15),
            "motor_speed_rpm": 1450 + random.uniform(-8, 8),
            "airflow_nm3_h": 80000 + 1200 * math.sin(t / 6) + random.uniform(-300, 300),
            "power_consumption_kw": 320 + 12 * math.sin(t / 5) + random.uniform(-4, 4),
        }

        # Occasional synthetic abnormal condition
        if cycle % 25 == 0:
            readings["vibration_mm_s"] = 5.5
            readings["airflow_nm3_h"] *= 0.72

    elif equipment_type == "REHEATING_FURNACE":
        base_zones = [
            1080, 1100, 1120, 1140,
            1160, 1180, 1150, 1110
        ]

        readings = {
            f"zone{i + 1}_temp_c": base + 3 * math.sin(t / 5 + i / 3)
            + random.uniform(-2, 2)
            for i, base in enumerate(base_zones)
        }

        readings.update({
            "furnace_pressure_pa": 15 + random.uniform(-1.0, 1.0),
            "fuel_flow_nm3_h": 8500 + 250 * math.sin(t / 6) + random.uniform(-80, 80),
            "billet_throughput_tph": 200 + random.uniform(-5, 5),
        })

        if cycle % 25 == 0:
            readings["zone4_temp_c"] += 90
            readings["furnace_pressure_pa"] = 28

    elif equipment_type == "COOLING_FAN":
        readings = {
            "inlet_air_temperature_c": 38 + random.uniform(-1.0, 1.0),
            "airflow_m3_h": 60000 + 1000 * math.sin(t / 5) + random.uniform(-300, 300),
            "fan_head_mm_h2o": 550 + random.uniform(-12, 12),
            "vibration_mm_s": 1.4 + random.uniform(-0.15, 0.15),
            "motor_speed_rpm": 960 + random.uniform(-8, 8),
            "power_consumption_kw": 180 + 8 * math.sin(t / 4) + random.uniform(-3, 3),
        }

        if cycle % 25 == 0:
            readings["vibration_mm_s"] = 5.0
            readings["fan_head_mm_h2o"] = 420

    else:
        raise ValueError(f"Unknown equipment type: {equipment_type}")

    return {
        key: round(float(value), 3)
        for key, value in readings.items()
    }

def send_reading(equipment, readings):
    """Send a reading to the existing Spring Boot API."""

    payload = {
        "equipmentId": equipment["id"],
        "readings": readings,
    }

    body = json.dumps(payload).encode("utf-8")

    request = urllib.request.Request(
        SPRING_BOOT_URL,
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    with urllib.request.urlopen(request, timeout=10) as response:
        return json.loads(response.read().decode("utf-8"))

async def run_simulator(state):
    """Continuously generate and submit readings."""

    cycle = 0

    while True:
        cycle += 1

        for equipment in EQUIPMENT:
            readings = generate_readings(
                equipment["type"],
                cycle,
            )

            try:
                result = await asyncio.to_thread(
                    send_reading,
                    equipment,
                    readings,
                )

                state["readings_sent"] += 1
                state["last_reading_at"] = datetime.now(
                    timezone.utc
                ).isoformat()

                state["last_error"] = None

                print(
                    f"[{equipment['name']}] "
                    f"Status: {result.get('status')} | "
                    f"Score: {result.get('anomalyScore')}"
                )

            except Exception as exc:
                state["last_error"] = str(exc)

                print(
                    f"[ERROR] {equipment['name']}: {exc}"
                )

        await asyncio.sleep(INTERVAL_SECONDS)