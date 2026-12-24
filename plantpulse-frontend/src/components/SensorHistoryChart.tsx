
import { useCallback, useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import api from "../api/axiosInstance";
import type { Equipment, SensorReading } from "../types";

interface ChartPoint {
  time: string;
  timestamp: number;
  value: number;
}

interface EquipmentHistory {
  equipment: Equipment;
  readings: SensorReading[];
}

export default function SensorHistoryChart({
  equipment,
}: {
  equipment: Equipment[];
}) {
  const [history, setHistory] = useState<EquipmentHistory[]>([]);
  const [selectedSensors, setSelectedSensors] = useState<
    Record<string, string>
  >({});

  const loadHistory = useCallback(async () => {
    const results = await Promise.allSettled(
      equipment.map(async (item) => {
        const response = await api.get<SensorReading[]>(
          `/equipment/${item.id}/readings`
        );

        return {
          equipment: item,
          readings: response.data,
        };
      })
    );

    const valid = results
      .filter(
        (result): result is PromiseFulfilledResult<EquipmentHistory> =>
          result.status === "fulfilled"
      )
      .map((result) => result.value);

    setHistory(valid);

    setSelectedSensors((previous) => {
      const next = { ...previous };

      valid.forEach(({ equipment: item, readings }) => {
        const firstReading = readings[0];
        const keys = firstReading
          ? Object.keys(firstReading.readings)
          : [];

        if (!next[item.id] || !keys.includes(next[item.id])) {
          next[item.id] = keys[0] ?? "";
        }
      });

      return next;
    });
  }, [equipment]);

  useEffect(() => {
    if (!equipment.length) return;

    loadHistory();
    // SensorHistoryChart
    const timer = setInterval(loadHistory, 15000);

    return () => clearInterval(timer);
  }, [loadHistory, equipment.length]);

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          Historical Sensor Trends
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Trends from the latest 100 recorded readings per equipment unit.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {history.map(({ equipment: item, readings }) => {
          const sensorKeys = readings[0]
            ? Object.keys(readings[0].readings)
            : [];

          const selected = selectedSensors[item.id] ?? "";

          const chartData: ChartPoint[] = [...readings]
            .reverse()
            .filter((reading) => reading.readings[selected] !== undefined)
            .map((reading) => ({
              time: new Date(reading.recordedAt).toLocaleTimeString(),
              timestamp: new Date(reading.recordedAt).getTime(),
              value: reading.readings[selected],
            }));

          return (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-800">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Sensor history
                  </p>
                </div>

                <select
                  value={selected}
                  onChange={(event) =>
                    setSelectedSensors((previous) => ({
                      ...previous,
                      [item.id]: event.target.value,
                    }))
                  }
                  className="max-w-48 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-slate-400"
                >
                  {sensorKeys.map((key) => (
                    <option key={key} value={key}>
                      {key.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-5 h-64">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="time"
                        tick={{ fontSize: 10 }}
                        minTickGap={25}
                      />
                      <YAxis
                        tick={{ fontSize: 11 }}
                        width={65}
                        domain={["auto", "auto"]}
                      />
                      <Tooltip
                        labelFormatter={(_, payload) =>
                          payload?.[0]?.payload?.time ?? ""
                        }
                        formatter={(value) => [
                          Number(value).toFixed(2),
                          selected.replaceAll("_", " "),
                        ]}
                      />
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#0f766e"
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    No historical readings available.
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
