package com.plantpulse.dto;

import java.util.Map;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record SensorReadingRequest(
        @NotBlank String equipmentId,
        @NotNull @NotEmpty Map<String, Double> readings
) {}
