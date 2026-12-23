package com.plantpulse.service;

import java.util.List;

import org.springframework.stereotype.Service;
import com.plantpulse.dto.AlertView;
import com.plantpulse.repository.AnomalyPredictionRepository;

@Service
public class AlertService {

    private final AnomalyPredictionRepository repository;

    public AlertService(AnomalyPredictionRepository repository) {
        this.repository = repository;
    }
    
    public AlertView getLatestPrediction(String equipmentId) {

        return repository
                .findTopByReading_Equipment_IdOrderByCreatedAtDesc(equipmentId)
                .map(p -> new AlertView(
                        p.getId(),
                        p.getReading().getId(),
                        p.getReading().getEquipment().getId(),
                        p.getReading().getEquipment().getEquipmentType(),
                        p.getReading().getEquipment().getName(),
                        p.getStatus(),
                        p.getAnomalyScore(),
                        p.getThreshold(),
                        p.getCreatedAt(),
                        p.getReading().getReadings(),
                        p.getNote()
                ))
                .orElse(null);
    }

    public List<AlertView> getRecentAnomalies() {
        return repository.findTop100ByStatusOrderByCreatedAtDesc("ANOMALY")
                .stream()
                .map(p -> new AlertView(
                        p.getId(),
                        p.getReading().getId(),
                        p.getReading().getEquipment().getId(),
                        p.getReading().getEquipment().getEquipmentType(),
                        p.getReading().getEquipment().getName(),
                        p.getStatus(),
                        p.getAnomalyScore(),
                        p.getThreshold(),
                        p.getCreatedAt(),
                        p.getReading().getReadings(),
                        p.getNote()))
                .toList();
    }
}
