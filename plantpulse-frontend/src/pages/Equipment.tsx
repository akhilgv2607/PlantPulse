
import { useEffect, useState } from "react";
import api from "../api/axiosInstance";
import EquipmentCard from "../components/EquipmentCard";
import type { Equipment } from "../types";

export default function EquipmentPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/equipment")
      .then((res) => setEquipment(res.data))
      .catch((err) => console.error("Equipment loading failed:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 className="text-lg font-semibold text-slate-800">
        Equipment Registry
      </h2>
      <p className="mb-6 mt-1 text-sm text-slate-500">
        View equipment registered for monitoring.
      </p>

      {loading ? (
        <p className="text-sm text-slate-500">Loading equipment...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {equipment.map((item) => (
            <EquipmentCard key={item.id} equipment={item} />
          ))}
        </div>
      )}
    </div>
  );
}
