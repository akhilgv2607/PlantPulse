package com.plantpulse.dto;

import java.time.Instant;
import java.util.Map;

public record ReadingView(
        Long readingId,
        String equipmentId,
        String equipmentType,
        Map<String, Double> readings,
        Instant recordedAt
) {}
