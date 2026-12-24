
import { Factory, MapPin, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { Equipment } from "../types";

export default function EquipmentCard({
  equipment,
}: {
  equipment: Equipment;
}) {
  return (
    <Link
      to={`/equipment/${equipment.id}`}
      className="block rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="rounded-lg bg-slate-100 p-3 text-slate-700">
          <Factory size={21} />
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              equipment.active
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {equipment.active ? "Active" : "Inactive"}
          </span>
          <ArrowUpRight size={17} className="text-slate-400" />
        </div>
      </div>

      <h3 className="mt-4 font-semibold text-slate-800">
        {equipment.name}
      </h3>

      <p className="mt-1 text-xs text-slate-500">
        {equipment.id}
      </p>

      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <MapPin size={14} />
        {equipment.location}
      </div>

      <p className="mt-3 text-xs font-medium text-emerald-700">
        View equipment details →
      </p>
    </Link>
  );
}
