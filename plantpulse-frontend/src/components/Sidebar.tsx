import { NavLink } from "react-router-dom";
import {
  Activity,
  LayoutDashboard,
  Settings,
  Bell,
  Factory,
  BarChart3,
} from "lucide-react";

const links = [
  { name: "Overview", path: "/", icon: LayoutDashboard },
  { name: "Equipment", path: "/equipment", icon: Factory },
  { name: "Alerts", path: "/alerts", icon: Bell },
  { name: "Analytics", path: "/analytics", icon: BarChart3 },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-20 flex h-screen w-64 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
        <div className="rounded-lg bg-emerald-700 p-2 text-white">
          <Activity size={22} />
        </div>

        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-800">
            PlantPulse
          </h1>
          <p className="text-xs text-slate-500">Industrial Intelligence</p>
        </div>
      </div>

      <div className="px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="space-y-1">
          {links.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-emerald-50 text-emerald-800"
                    : "text-slate-600 hover:bg-slate-50"
                }`
              }
            >
              <Icon size={19} />
              {name}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto border-t border-slate-100 p-4">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-slate-500">
          <Settings size={18} />
          <span className="text-sm">PlantPulse AI Demo</span>
        </div>
      </div>
    </aside>
  );
}