
import { useCallback, useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";

import api from "../api/axiosInstance";

interface AnalyticsData {
  distribution: {
    normal: number;
    anomaly: number;
  };
  equipmentStats: {
    equipmentId: string;
    equipmentName: string;
    anomalyCount: number;
    normalCount: number;
  }[];
  hourlyStats: {
    time: string;
    anomalyCount: number;
    normalCount: number;
  }[];
}

const PIE_COLORS = ["#059669", "#dc2626"];

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    try {
      const response = await api.get<AnalyticsData>("/analytics");
      setData(response.data);
      setError("");
    } catch (err) {
      console.error("Analytics loading failed:", err);
      setError("Unable to load analytics. Check the backend.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();

    const timer = setInterval(loadAnalytics, 15000);
    return () => clearInterval(timer);
  }, [loadAnalytics]);

  if (loading) {
    return (
      <p className="py-10 text-center text-sm text-slate-500">
        Loading analytics...
      </p>
    );
  }

  if (error && !data) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
        {error}
        <button
          onClick={loadAnalytics}
          className="ml-3 font-semibold underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  const distributionData = [
    { name: "Normal", value: data.distribution.normal },
    { name: "Anomaly", value: data.distribution.anomaly },
  ];

  const total =
    data.distribution.normal + data.distribution.anomaly;

  const hourlyData = data.hourlyStats.map((item) => ({
    ...item,
    time: new Date(item.time).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  }));

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-xl font-semibold text-slate-800">
          Historical Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Prediction statistics and anomaly trends across monitored equipment.
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
          {error} Showing the last successfully loaded data.
        </p>
      )}

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Predictions</p>
          <p className="mt-2 text-2xl font-semibold text-slate-800">
            {total.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Normal Predictions</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-700">
            {data.distribution.normal.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Anomaly Predictions</p>
          <p className="mt-2 text-2xl font-semibold text-red-700">
            {data.distribution.anomaly.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Distribution and equipment anomaly count */}
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-800">
            Normal vs Anomaly Distribution
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Overall prediction classification.
          </p>

          <div className="mt-4 h-72">
            {total > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label={({ name, percent }) =>
                      `${name} ${((percent ?? 0) * 100).toFixed(1)}%`
                    }
                  >
                    {distributionData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={PIE_COLORS[index]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No prediction data available.
              </div>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-800">
            Total Anomalies per Equipment
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Equipment ranked by anomaly predictions.
          </p>

          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.equipmentStats}
                layout="vertical"
                margin={{ left: 15, right: 15 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="equipmentName"
                  width={125}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip />
                <Bar
                  dataKey="anomalyCount"
                  name="Anomalies"
                  fill="#dc2626"
                  radius={[0, 5, 5, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Equipment comparison */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-slate-800">
          Equipment-wise Prediction Comparison
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Compare normal and anomaly predictions for each unit.
        </p>

        <div className="mt-5 h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.equipmentStats}
              margin={{ top: 10, right: 15, left: 5, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="equipmentName"
                tick={{ fontSize: 11 }}
              />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="normalCount"
                name="Normal"
                fill="#059669"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="anomalyCount"
                name="Anomaly"
                fill="#dc2626"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Hourly anomaly frequency */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-slate-800">
          Anomaly Frequency Over Time
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Hourly prediction counts over the last 24 hours.
        </p>

        <div className="mt-5 h-80">
          {hourlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 11 }}
                />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="anomalyCount"
                  name="Anomalies"
                  stroke="#dc2626"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="normalCount"
                  name="Normal"
                  stroke="#059669"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              No predictions recorded in the last 24 hours.
            </div>
          )}
        </div>
      </section>

      <p className="text-xs text-slate-400">
        Analytics are based on stored synthetic demonstration predictions.
        Historical totals depend on the records retained in the database.
      </p>
    </div>
  );
}
