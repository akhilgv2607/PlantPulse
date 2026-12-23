package com.plantpulse.controller;


import java.util.List;
import org.springframework.web.bind.annotation.*;
import com.plantpulse.dto.AlertView;
import com.plantpulse.service.AlertService;
import org.springframework.http.ResponseEntity;


@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    private final AlertService service;

    public AlertController(AlertService service) {
        this.service = service;
    }

    @GetMapping
    public List<AlertView> getAlerts() {
        return service.getRecentAnomalies();
    }
    
    @GetMapping("/latest/{equipmentId}")
    public ResponseEntity<AlertView> getLatestPrediction(
            @PathVariable String equipmentId) {

        AlertView prediction = service.getLatestPrediction(equipmentId);

        if (prediction == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(prediction);
    }
    
}


