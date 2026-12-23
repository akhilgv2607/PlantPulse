package com.plantpulse.dto;

import java.time.Instant;
import java.util.Map;

public record AlertView(
        Long predictionId,
        Long readingId,
        String equipmentId,
        String equipmentType,
        String equipmentName,
        String status,
        double anomalyScore,
        double threshold,
        Instant createdAt,
        Map<String, Double> readings,
        String note
) {}
