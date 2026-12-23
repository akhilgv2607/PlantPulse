from pathlib import Path
import argparse
import numpy as np
import pandas as pd

EQUIPMENT = {
    "combustion_air_fan": ["inlet_temperature_c","static_pressure_kpa","vibration_mm_s","motor_speed_rpm","airflow_nm3_h","power_consumption_kw"],
    "reheating_furnace": [*[f"zone{i}_temp_c" for i in range(1,9)],"furnace_pressure_pa","fuel_flow_nm3_h","billet_throughput_tph"],
    "cooling_fan": ["inlet_air_temperature_c","airflow_m3_h","fan_head_mm_h2o","vibration_mm_s","motor_speed_rpm","power_consumption_kw"]
}
IDS={"combustion_air_fan":"CAF_001","reheating_furnace":"RF_001","cooling_fan":"CF_001"}

def ar_noise(n, scale, rng, rho=.55):
    e=rng.normal(0,scale,n); x=np.zeros(n)
    for i in range(1,n): x[i]=rho*x[i-1]+e[i]
    return x

def normal_data(eq,n,seed):
    r=np.random.default_rng(seed); t=np.arange(n); daily=np.sin(2*np.pi*t/1440)
    if eq=="combustion_air_fan":
        d={
          "inlet_temperature_c":45+2*daily+ar_noise(n,.55,r),
          "static_pressure_kpa":12+.30*daily+ar_noise(n,.12,r),
          "vibration_mm_s":1.9+np.abs(ar_noise(n,.10,r)),
          "motor_speed_rpm":1450+ar_noise(n,5,r),
          "airflow_nm3_h":80000+1400*daily+ar_noise(n,450,r),
          "power_consumption_kw":315+ar_noise(n,3.5,r)}
    elif eq=="reheating_furnace":
        base=[1080,1110,1140,1170,1180,1160,1130,1100]
        load=.50+.07*np.sin(2*np.pi*t/720)+ar_noise(n,.018,r)
        d={f"zone{i}_temp_c":b+18*np.sin(2*np.pi*t/1440+i*.15)+ar_noise(n,3.5,r) for i,b in enumerate(base,1)}
        d.update({
          "furnace_pressure_pa":15+ar_noise(n,.65,r),
          "fuel_flow_nm3_h":9900+1450*load+ar_noise(n,120,r),
          "billet_throughput_tph":200*load+ar_noise(n,2.5,r)})
    else:
        d={
          "inlet_air_temperature_c":37.5+1.2*daily+ar_noise(n,.45,r),
          "airflow_m3_h":60000+1000*daily+ar_noise(n,400,r),
          "fan_head_mm_h2o":550+9*daily+ar_noise(n,3.5,r),
          "vibration_mm_s":1.7+np.abs(ar_noise(n,.09,r)),
          "motor_speed_rpm":960+ar_noise(n,5,r),
          "power_consumption_kw":185+ar_noise(n,3,r)}
    df=pd.DataFrame(d)
    df["timestamp"]=pd.date_range("2026-01-01",periods=n,freq="min")
    df["equipment_id"]=IDS[eq]; df["equipment_type"]=eq.upper(); df["label"]=0
    return df

def inject_anomalies(df,eq,seed,rate=.12):
    r=np.random.default_rng(seed); out=df.copy(); n=len(out)
    target=max(1,int(n*rate)); marked=0; attempts=0
    while marked<target and attempts<n:
        attempts+=1
        start=int(r.integers(10,n-20)); duration=int(r.integers(8,19))
        idx=np.arange(start,min(start+duration,n))
        if out.loc[idx,"label"].any(): continue
        severity=r.uniform(.85,1.15)
        if eq=="combustion_air_fan":
            kind=int(r.integers(5))
            if kind==0: out.loc[idx,"vibration_mm_s"] += 2.8*severity
            elif kind==1:
                out.loc[idx,"airflow_nm3_h"] -= 12500*severity
                out.loc[idx,"static_pressure_kpa"] += 2.8*severity
            elif kind==2: out.loc[idx,"inlet_temperature_c"] += 13*severity
            elif kind==3:
                out.loc[idx,"motor_speed_rpm"] -= 190*severity
                out.loc[idx,"airflow_nm3_h"] -= 9000*severity
            else: out.loc[idx,"power_consumption_kw"] += 65*severity
        elif eq=="reheating_furnace":
            kind=int(r.integers(5))
            if kind==0:
                z=int(r.integers(1,9)); out.loc[idx,f"zone{z}_temp_c"] += 85*severity
            elif kind==1:
                out.loc[idx,"furnace_pressure_pa"] += 9*severity
            elif kind==2:
                out.loc[idx,"fuel_flow_nm3_h"] += 2600*severity
            elif kind==3:
                out.loc[idx,"billet_throughput_tph"] -= 48*severity
                out.loc[idx,"fuel_flow_nm3_h"] += 1600*severity
            else:
                out.loc[idx,"zone4_temp_c"] += 75*severity
                out.loc[idx,"zone5_temp_c"] -= 65*severity
        else:
            kind=int(r.integers(5))
            if kind==0: out.loc[idx,"vibration_mm_s"] += 2.7*severity
            elif kind==1: out.loc[idx,"airflow_m3_h"] -= 11500*severity
            elif kind==2: out.loc[idx,"fan_head_mm_h2o"] += 115*severity
            elif kind==3:
                out.loc[idx,"motor_speed_rpm"] -= 170*severity
                out.loc[idx,"airflow_m3_h"] -= 8500*severity
            else: out.loc[idx,"power_consumption_kw"] += 55*severity
        out.loc[idx,"label"]=1
        marked=int(out.label.sum())
    return out

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--output",default="data")
    p.add_argument("--train-size",type=int,default=16000)
    p.add_argument("--validation-size",type=int,default=4000)
    p.add_argument("--test-size",type=int,default=5000)
    a=p.parse_args(); out=Path(a.output); out.mkdir(parents=True,exist_ok=True)
    for j,eq in enumerate(EQUIPMENT):
        for split,n,seed in [("train",a.train_size,100+j*31),("validation",a.validation_size,101+j*31),("test",a.test_size,102+j*31)]:
            df=normal_data(eq,n,seed)
            if split=="test": df=inject_anomalies(df,eq,900+j,.12)
            df.to_csv(out/f"{eq}_{split}.csv",index=False)
            print(f"{eq}_{split}: rows={len(df)}, anomalies={int(df.label.sum())}")
if __name__=="__main__": main()
