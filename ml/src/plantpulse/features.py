import numpy as np
import pandas as pd


def engineer_frame(df, equipment_type, baseline=None):
    """Small set of equipment-specific, interpretable features."""
    x = df.copy()
    eq = equipment_type.lower()

    if eq == "combustion_air_fan":
        airflow = x["airflow_nm3_h"].clip(lower=1)
        x["pressure_airflow_ratio"] = x["static_pressure_kpa"] / (airflow / 80000.0)
        x["power_airflow_ratio"] = x["power_consumption_kw"] / (airflow / 80000.0)
        x["speed_deviation_rpm"] = x["motor_speed_rpm"] - 1450.0
        x["temperature_deviation_c"] = x["inlet_temperature_c"] - 45.0
        x["pressure_deviation_kpa"] = x["static_pressure_kpa"] - 12.0
        x["airflow_deviation_pct"] = (x["airflow_nm3_h"] - 80000.0) / 80000.0 * 100

    elif eq == "reheating_furnace":
        zones = [f"zone{i}_temp_c" for i in range(1, 9)]
        x["zone_temperature_mean_c"] = x[zones].mean(axis=1)
        x["zone_temperature_spread_c"] = x[zones].max(axis=1) - x[zones].min(axis=1)
        x["zone_temperature_std_c"] = x[zones].std(axis=1)
        x["fuel_per_tonne"] = x["fuel_flow_nm3_h"] / x["billet_throughput_tph"].clip(lower=15)
        # Removed the old duplicate fuel_throughput_product feature.
        x["furnace_pressure_deviation_pa"] = x["furnace_pressure_pa"] - 15.0

    elif eq == "cooling_fan":
        airflow = x["airflow_m3_h"].clip(lower=1)
        x["airflow_head_ratio"] = airflow / x["fan_head_mm_h2o"].clip(lower=1)
        x["power_airflow_ratio"] = x["power_consumption_kw"] / (airflow / 60000.0)
        x["speed_deviation_rpm"] = x["motor_speed_rpm"] - 960.0
        x["airflow_deviation_pct"] = (x["airflow_m3_h"] - 60000.0) / 60000.0 * 100
        x["head_deviation_pct"] = (x["fan_head_mm_h2o"] - 550.0) / 550.0 * 100

    else:
        raise ValueError(f"Unknown equipment type: {equipment_type}")

    return x.replace([np.inf, -np.inf], np.nan)
