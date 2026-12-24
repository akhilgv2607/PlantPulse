
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Factory,
} from "lucide-react";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import api from "../api/axiosInstance";
import type { Equipment, SensorReading, Prediction, AnomalyAlert } from "../types";

export default function EquipmentDetails() {
  const { equipmentId } = useParams<{ equipmentId: string }>();

  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [history, setHistory] = useState<SensorReading[]>([]);
  const [alerts, setAlerts] = useState<AnomalyAlert[]>([]);
  const [selectedSensor, setSelectedSensor] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEquipment = useCallback(async () => {
    try {
      const response = await api.get<Equipment[]>("/equipment");
      const selected = response.data.find(
        (item) => item.id === equipmentId
      );

      setEquipment(selected ?? null);
    } catch (err) {
      console.error("Equipment loading failed:", err);
      setError("Unable to load equipment information.");
    }
  }, [equipmentId]);

  const loadPrediction = useCallback(async () => {
    if (!equipmentId) return;

    try {
      const response = await api.get<Prediction>(
        `/alerts/latest/${equipmentId}`
      );
      setPrediction(response.data);
      setError("");
    } catch (err) {
      console.error("Prediction loading failed:", err);
    }
  }, [equipmentId]);

  const loadHistory = useCallback(async () => {
    if (!equipmentId) return;

    try {
      const response = await api.get<SensorReading[]>(
        `/equipment/${equipmentId}/readings`
      );

      setHistory(response.data);

      const first = response.data[0];
      if (first) {
        const keys = Object.keys(first.readings);
        setSelectedSensor((previous) =>
          keys.includes(previous) ? previous : keys[0] ?? ""
        );
      }
    } catch (err) {
      console.error("History loading failed:", err);
    }
  }, [equipmentId]);

  const loadAlerts = useCallback(async () => {
    if (!equipmentId) return;

    try {
      const response = await api.get<AnomalyAlert[]>("/alerts");

      setAlerts(
        response.data
          .filter((alert) => alert.equipmentId === equipmentId)
          .slice(0, 5)
      );
    } catch (err) {
      console.error("Alerts loading failed:", err);
    }
  }, [equipmentId]);

  useEffect(() => {
    let active = true;

    const initialLoad = async () => {
      setLoading(true);
      await loadEquipment();
      if (!active) return;

      await Promise.all([
        loadPrediction(),
        loadHistory(),
        loadAlerts(),
      ]);

      if (active) setLoading(false);
    };

    initialLoad();

    const predictionTimer = setInterval(loadPrediction, 3000);
    const historyTimer = setInterval(loadHistory, 15000);
    const alertsTimer = setInterval(loadAlerts, 10000);

    return () => {
      active = false;
      clearInterval(predictionTimer);
      clearInterval(historyTimer);
      clearInterval(alertsTimer);
    };
  }, [
    loadEquipment,
    loadPrediction,
    loadHistory,
    loadAlerts,
  ]);

  if (loading) {
    return (
      <p className="text-sm text-slate-500">
        Loading equipment details...
      </p>
    );
  }

  if (!equipment) {
    return (
      <div className="space-y-3">
        <p className="text-slate-700">Equipment not found.</p>
        <Link to="/equipment" className="text-sm text-emerald-700">
          Back to equipment
        </Link>
      </div>
    );
  }

  const chartData = [...history]
    .reverse()
    .filter((reading) => reading.readings[selectedSensor] !== undefined)
    .map((reading) => ({
      time: new Date(reading.recordedAt).toLocaleTimeString(),
      value: reading.readings[selectedSensor],
    }));

  const sensorKeys = history[0]
    ? Object.keys(history[0].readings)
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          to="/equipment"
          className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-emerald-700"
        >
          <ArrowLeft size={16} />
          Back to equipment
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-slate-100 p-3 text-slate-700">
                <Factory size={24} />
              </div>

              <div>
                <h1 className="text-2xl font-semibold text-slate-800">
                  {equipment.name}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  {equipment.id} · {equipment.location}
                </p>
              </div>
            </div>
          </div>

          <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
            Equipment {equipment.active ? "Active" : "Inactive"}
          </span>
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
          {error}
        </p>
      )}

      {/* Latest Prediction */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-800">
              Current ML Assessment
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Latest prediction from the Isolation Forest model.
            </p>
          </div>

          {prediction && (
            <span
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${
                prediction.status === "NORMAL"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {prediction.status === "NORMAL" ? (
                <CheckCircle2 size={16} />
              ) : (
                <AlertTriangle size={16} />
              )}
              {prediction.status}
            </span>
          )}
        </div>

        {prediction ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Anomaly Score</p>
              <p className="mt-2 text-xl font-semibold text-slate-800">
                {prediction.anomalyScore.toFixed(5)}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Model Threshold</p>
              <p className="mt-2 text-xl font-semibold text-slate-800">
                {prediction.threshold.toFixed(5)}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Last Prediction</p>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Clock size={15} />
                {new Date(prediction.createdAt).toLocaleTimeString()}
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-5 text-sm text-slate-500">
            No prediction available yet.
          </p>
        )}
      </section>

      {/* Latest Sensor Values */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Activity size={19} className="text-slate-600" />
          <h2 className="font-semibold text-slate-800">
            Latest Sensor Readings
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {prediction &&
            Object.entries(prediction.readings).map(([key, value]) => (
              <div
                key={key}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <p className="text-xs capitalize text-slate-500">
                  {key.replaceAll("_", " ")}
                </p>
                <p className="mt-2 text-xl font-semibold text-slate-800">
                  {value.toLocaleString("en-IN", {
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
            ))}
        </div>
      </section>

      {/* Historical Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-800">
              Historical Sensor Trends
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Latest 100 recorded readings.
            </p>
          </div>

          <select
            value={selectedSensor}
            onChange={(event) => setSelectedSensor(event.target.value)}
            className="max-w-56 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            {sensorKeys.map((key) => (
              <option key={key} value={key}>
                {key.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 h-72">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                <YAxis domain={["auto", "auto"]} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#0f766e"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              No historical readings available.
            </div>
          )}
        </div>
      </section>

      {/* Recent Alerts */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-slate-800">
          Recent Anomaly Alerts
        </h2>

        <div className="mt-4 space-y-3">
          {alerts.length > 0 ? (
            alerts.map((alert) => (
              <div
                key={alert.predictionId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-100 bg-red-50/50 p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Anomaly detected
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(alert.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-semibold text-red-700">
                    {alert.anomalyScore.toFixed(5)}
                  </p>
                  <p className="text-xs text-slate-500">
                    Anomaly score
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="py-4 text-sm text-slate-500">
              No recent anomaly alerts for this equipment.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
