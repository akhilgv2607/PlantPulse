package com.plantpulse.dto;

public record DashboardSummary(
        long equipmentCount,
        long readingCount,
        long anomalyCount,
        long normalCount
) {}
