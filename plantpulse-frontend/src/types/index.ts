
export interface Equipment {
  id: string;
  equipmentType: string;
  name: string;
  location: string;
  active: boolean;
}

export interface DashboardSummary {
  equipmentCount: number;
  readingCount: number;
  anomalyCount: number;
  normalCount: number;
}

export interface Alert {
  predictionId: number;
  equipmentId: string;
  equipmentName: string;
  status: string;
  anomalyScore: number;
  recordedAt: string;
}


export interface SensorReading {
  readingId: number;
  equipmentId: string;
  equipmentType: string;
  readings: Record<string, number>;
  recordedAt: string;
}

export interface AnomalyAlert {
  predictionId: number;
  readingId: number;
  equipmentId: string;
  equipmentType: string;
  equipmentName: string;
  status: "NORMAL" | "ANOMALY";
  anomalyScore: number;
  threshold: number;
  createdAt: string;
  readings: Record<string, number>;
  note?: string;
}

export interface LatestEquipmentData {
  equipmentId: string;
  equipmentName: string;
  status: "NORMAL" | "ANOMALY" | "NO_DATA";
  anomalyScore?: number;
  threshold?: number;
  readings?: Record<string, number>;
  recordedAt?: string;
}


export interface Prediction {
  predictionId: number;
  readingId: number;
  equipmentId: string;
  equipmentType: string;
  equipmentName: string;
  status: "NORMAL" | "ANOMALY";
  anomalyScore: number;
  threshold: number;
  createdAt: string;
  readings: Record<string, number>;
  note?: string;
}

