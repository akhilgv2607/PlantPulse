package com.plantpulse.dto;

import java.time.Instant;
import java.util.Map;

public record PredictionResult(
        Long readingId,
        String equipmentId,
        String equipmentType,
        String equipmentName,
        Map<String, Double> readings,
        Instant recordedAt,
        Long predictionId,
        String status,
        double anomalyScore,
        double threshold,
        String model,
        String note
) {}
