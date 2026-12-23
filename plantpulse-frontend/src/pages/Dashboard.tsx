
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Factory,
  RefreshCw,
} from "lucide-react";

import api from "../api/axiosInstance";
import StatCard from "../components/StatCard";
import EquipmentCard from "../components/EquipmentCard";
import LiveEquipmentMonitoring from "../components/LiveEquipmentMonitoring";
import SensorHistoryChart from "../components/SensorHistoryChart";
import LatestAlerts from "../components/LatestAlerts";

import type { DashboardSummary, Equipment } from "../types";

export default function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      const [summaryResponse, equipmentResponse] = await Promise.all([
        api.get("/dashboard/summary"),
        api.get("/equipment"),
      ]);

      setSummary(summaryResponse.data);
      setEquipment(equipmentResponse.data);
      setError("");
    } catch (err) {
      console.error("Dashboard loading failed:", err);
      setError(
        "Unable to connect to the backend. Check whether Spring Boot is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();

    const timer = setInterval(loadDashboard, 3000);

    return () => clearInterval(timer);
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center text-slate-500">
        <RefreshCw className="mr-2 animate-spin" size={18} />
        Loading dashboard...
      </div>
    );
  }

  if (error && !summary) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
        {error}
        <button
          onClick={loadDashboard}
          className="ml-3 font-semibold underline"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {error && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
          {error}
        </p>
      )}

      {/* Monitoring Summary */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-800">
            Monitoring Summary
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Overview of equipment and recorded sensor activity.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Equipment"
            value={summary?.equipmentCount ?? 0}
            description="Registered equipment"
            icon={<Factory size={19} />}
          />

          <StatCard
            title="Sensor Readings"
            value={summary?.readingCount ?? 0}
            description="Readings recorded"
            icon={<Activity size={19} />}
          />

          <StatCard
            title="Normal Predictions"
            value={summary?.normalCount ?? 0}
            description="Classified as normal"
            icon={<CheckCircle2 size={19} />}
          />

          <StatCard
            title="Anomaly Alerts"
            value={summary?.anomalyCount ?? 0}
            description="Anomalies detected"
            icon={<AlertTriangle size={19} />}
          />
        </div>
      </section>

      {/* Equipment Registry */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Monitored Equipment
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Equipment registered in the Special Bar Mill demo.
            </p>
          </div>

          <button
            onClick={loadDashboard}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {equipment.map((item) => (
            <EquipmentCard key={item.id} equipment={item} />
          ))}
        </div>
      </section>

      {/* Live Monitoring */}
      <LiveEquipmentMonitoring equipment={equipment} />

      {/* Historical Charts */}
      <SensorHistoryChart equipment={equipment} />

      {/* Latest Alerts */}
      <LatestAlerts />
    </div>
  );
}
