
import { useCallback, useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import api from "../api/axiosInstance";
import type { AnomalyAlert } from "../types";

export default function LatestAlerts() {
  const [alerts, setAlerts] = useState<AnomalyAlert[]>([]);
  const [error, setError] = useState("");

  const loadAlerts = useCallback(async () => {
    try {
      const response = await api.get<AnomalyAlert[]>("/alerts");
      setAlerts(response.data.slice(0, 5));
      setError("");
    } catch (err) {
      console.error("Unable to fetch alerts:", err);
      setError("Unable to load recent alerts.");
    }
  }, []);

  useEffect(() => {
    loadAlerts();

    // LatestAlerts
    const timer = setInterval(loadAlerts, 10000);
    return () => clearInterval(timer);
  }, [loadAlerts]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-800">
          Latest Anomaly Alerts
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Most recent abnormal ML predictions.
        </p>
      </div>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {!error && alerts.length === 0 && (
        <p className="py-5 text-center text-sm text-slate-500">
          No anomaly alerts recorded.
        </p>
      )}

      <div className="space-y-3">
        {alerts.map((alert) => (
          <div
            key={alert.predictionId}
            className="flex flex-col gap-2 rounded-lg border border-red-100 bg-red-50/50 p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                size={18}
                className="mt-0.5 shrink-0 text-red-600"
              />

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {alert.equipmentName}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {alert.equipmentId} · Prediction #{alert.predictionId}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {new Date(alert.createdAt).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="sm:text-right">
              <p className="text-xs font-semibold text-red-700">
                ANOMALY
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Score: {alert.anomalyScore.toFixed(5)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
