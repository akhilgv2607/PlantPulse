
import { Activity } from "lucide-react";
import SimulationControls from "./SimulationControls";

export default function Header() {
  return (
    <header className="flex min-h-20 flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-8 py-4">
      <div>
        <h2 className="text-xl font-semibold text-slate-800">
          Plant Overview
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Special Bar Mill · Equipment Monitoring
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-5">
        <SimulationControls />

        <div className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2">
          <Activity size={16} className="text-emerald-700" />

          <span className="text-xs font-medium text-slate-600">
            Monitoring Dashboard
          </span>
        </div>
      </div>
    </header>
  );
}