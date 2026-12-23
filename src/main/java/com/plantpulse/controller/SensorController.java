package com.plantpulse.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import com.plantpulse.dto.*;
import com.plantpulse.service.SensorService;

@RestController
@RequestMapping("/api")
public class SensorController {

    private final SensorService sensorService;

    public SensorController(SensorService sensorService) {
        this.sensorService = sensorService;
    }

    @PostMapping("/readings")
    @ResponseStatus(HttpStatus.CREATED)
    public PredictionResult submitReading(@Valid @RequestBody SensorReadingRequest request) {
        return sensorService.submitReading(request);
    }

    @GetMapping("/equipment/{equipmentId}/readings")
    public List<ReadingView> getRecentReadings(@PathVariable String equipmentId) {
        return sensorService.getRecentReadings(equipmentId);
    }
}
