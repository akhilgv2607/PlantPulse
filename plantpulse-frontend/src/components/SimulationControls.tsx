
import { useEffect, useState } from "react";
import { Play, Square, Radio, RefreshCw } from "lucide-react";
import api from "../api/axiosInstance";

interface SimulatorStatus {
  running: boolean;
  readings_sent: number;
  last_reading_at: string | null;
  last_error: string | null;
}

export default function SimulationControls() {
  const [status, setStatus] = useState<SimulatorStatus>({
    running: false,
    readings_sent: 0,
    last_reading_at: null,
    last_error: null,
  });

  const [busy, setBusy] = useState(false);

  const fetchStatus = async () => {
    try {
      const response = await api.get<SimulatorStatus>(
        "http://localhost:8001/simulator/status"
      );
      setStatus(response.data);
    } catch (error) {
      console.error("Simulator status error:", error);
    }
  };

  useEffect(() => {
    fetchStatus();

    const interval = setInterval(fetchStatus, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleSimulation = async (action: "start" | "stop") => {
    try {
      setBusy(true);

      await api.post(
        `http://localhost:8001/simulator/${action}`
      );

      await fetchStatus();
    } catch (error) {
      console.error("Simulation control failed:", error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2">
        <span
          className={`h-2 w-2 rounded-full ${
            status.running ? "bg-emerald-500" : "bg-slate-400"
          }`}
        />

        <span className="text-xs font-medium text-slate-600">
          {status.running ? "Simulation Running" : "Simulation Stopped"}
        </span>
      </div>

      <button
        disabled={busy}
        onClick={() =>
          handleSimulation(status.running ? "stop" : "start")
        }
        className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:opacity-50 ${
          status.running
            ? "bg-slate-700 hover:bg-slate-800"
            : "bg-emerald-700 hover:bg-emerald-800"
        }`}
      >
        {busy ? (
          <RefreshCw size={15} className="animate-spin" />
        ) : status.running ? (
          <Square size={14} />
        ) : (
          <Play size={15} />
        )}

        {status.running ? "Stop Simulation" : "Start Simulation"}
      </button>

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Radio size={15} />
        {status.readings_sent} readings sent
      </div>

      {status.last_error && (
        <p className="w-full text-xs text-amber-700">
          Latest submission error: {status.last_error}
        </p>
      )}
    </div>
  );
}