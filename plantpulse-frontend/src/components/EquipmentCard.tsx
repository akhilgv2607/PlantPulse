
import { Factory, MapPin } from "lucide-react";
import type { Equipment } from "../types";

export default function EquipmentCard({
  equipment,
}: {
  equipment: Equipment;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-300">
      <div className="flex items-start justify-between">
        <div className="rounded-lg bg-slate-100 p-3 text-slate-700">
          <Factory size={21} />
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            equipment.active
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-500"
          }`}
        >
          {equipment.active ? "Active" : "Inactive"}
        </span>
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
    </div>
  );
}
