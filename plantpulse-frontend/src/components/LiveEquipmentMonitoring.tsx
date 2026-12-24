
import { useCallback, useEffect, useState } from "react";
import { Activity, AlertTriangle, CheckCircle2 } from "lucide-react";
import api from "../api/axiosInstance";
import type { Equipment, Prediction } from "../types";

interface Props {
  equipment: Equipment[];
}

export default function LiveEquipmentMonitoring({ equipment }: Props) {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [errors, setErrors] = useState<string[]>([]);

  const loadPredictions = useCallback(async () => {
    const results = await Promise.allSettled(
      equipment.map((item) =>
        api.get<Prediction>(`/alerts/latest/${item.id}`)
      )
    );

    const successful: Prediction[] = [];
    const failed: string[] = [];

    results.forEach((result, index) => {
      if (result.status === "fulfilled") {
        successful.push(result.value.data);
      } else {
        failed.push(equipment[index].name);
      }
    });

    if (successful.length > 0) {
    setPredictions((previous) => {
      const updated = new Map(
        previous.map((item) => [item.equipmentId, item])
      );

      successful.forEach((item) => {
        updated.set(item.equipmentId, item);
      });

      return Array.from(updated.values());
  });
}
    setErrors(failed);
  }, [equipment]);

  useEffect(() => {
    if (!equipment.length) return;

    loadPredictions();
    const timer = setInterval(loadPredictions, 3000);

    return () => clearInterval(timer);
  }, [loadPredictions, equipment.length]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Live Equipment Monitoring
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Latest sensor readings and ML predictions.
          </p>
        </div>

        <span className="flex items-center gap-2 text-xs text-slate-500">
          <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
          Refreshes every 3 seconds
        </span>
      </div>

      {errors.map((name) => (
        <p key={name} className="text-sm text-amber-700">
          Unable to retrieve the latest prediction for {name}.
        </p>
      ))}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {equipment.map((item) => {
          const prediction = predictions.find(
            (p) => p.equipmentId === item.id
          );

          const isNormal = prediction?.status === "NORMAL";

          return (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-800">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.id} · {item.location}
                  </p>
                </div>

                {prediction ? (
                  <span
                    className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      isNormal
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {isNormal ? (
                      <CheckCircle2 size={13} />
                    ) : (
                      <AlertTriangle size={13} />
                    )}
                    {prediction.status}
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-500">
                    NO DATA
                  </span>
                )}
              </div>

              {prediction ? (
                <>
                  <div className="mt-4 rounded-lg bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">
                      Latest anomaly score
                    </p>
                    <p className="mt-1 text-lg font-semibold text-slate-800">
                      {prediction.anomalyScore.toFixed(5)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Threshold: {prediction.threshold.toFixed(5)}
                    </p>
                  </div>

                  <div className="mt-4">
                    <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <Activity size={14} />
                      Sensor readings
                    </p>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-3">
                      {Object.entries(prediction.readings).map(
                        ([key, value]) => (
                          <div key={key} className="min-w-0">
                            <p className="truncate text-xs capitalize text-slate-500">
                              {key.replaceAll("_", " ")}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-slate-800">
                              {value.toLocaleString("en-IN", {
                                maximumFractionDigits: 2,
                              })}
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-400">
                    Updated:{" "}
                    {new Date(prediction.createdAt).toLocaleTimeString()}
                  </p>
                </>
              ) : (
                <p className="mt-5 text-sm text-slate-500">
                  Waiting for the first prediction...
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
