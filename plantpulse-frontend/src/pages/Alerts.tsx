
import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import api from "../api/axiosInstance";
import type { Alert } from "../types";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/alerts")
      .then((res) => setAlerts(res.data))
      .catch((err) => console.error("Alerts loading failed:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 className="text-lg font-semibold text-slate-800">
        Anomaly Alerts
      </h2>
      <p className="mb-6 mt-1 text-sm text-slate-500">
        Review anomalies detected by the ML models.
      </p>

      {loading ? (
        <p className="text-sm text-slate-500">Loading alerts...</p>
      ) : alerts.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-500">No anomaly alerts found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Equipment</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Anomaly Score</th>
                <th className="px-5 py-4">Recorded At</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {alerts.map((alert) => (
                <tr key={alert.predictionId}>
                  <td className="px-5 py-4 font-medium text-slate-700">
                    {alert.equipmentName || alert.equipmentId}
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                      <AlertTriangle size={13} />
                      {alert.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {alert.anomalyScore?.toFixed(4) ?? "-"}
                  </td>
                  <td className="px-5 py-4 text-slate-500">
                    {alert.recordedAt
                      ? new Date(alert.recordedAt).toLocaleString()
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-4 text-xs text-slate-400">
        Anomaly alerts are based on synthetic demonstration data.
      </p>
    </div>
  );
}
