package com.plantpulse.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record MlPredictionResponse(
        @JsonProperty("equipment_id") String equipmentId,
        @JsonProperty("equipment_type") String equipmentType,
        String status,
        @JsonProperty("anomaly_score") double anomalyScore,
        double threshold,
        String model,
        String note
) {}
