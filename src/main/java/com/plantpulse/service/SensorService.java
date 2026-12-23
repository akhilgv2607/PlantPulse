package com.plantpulse.service;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.plantpulse.client.MlServiceClient;
import com.plantpulse.dto.*;
import com.plantpulse.entity.*;
import com.plantpulse.repository.*;

@Service
public class SensorService {

    private final EquipmentRepository equipmentRepository;
    private final SensorReadingRepository readingRepository;
    private final AnomalyPredictionRepository predictionRepository;
    private final MlServiceClient mlServiceClient;

    public SensorService(EquipmentRepository equipmentRepository,
                         SensorReadingRepository readingRepository,
                         AnomalyPredictionRepository predictionRepository,
                         MlServiceClient mlServiceClient) {
        this.equipmentRepository = equipmentRepository;
        this.readingRepository = readingRepository;
        this.predictionRepository = predictionRepository;
        this.mlServiceClient = mlServiceClient;
    }

    @Transactional
    public PredictionResult submitReading(SensorReadingRequest request) {
        Equipment equipment = equipmentRepository.findById(request.equipmentId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Unknown equipment ID: " + request.equipmentId()));

        if (!equipment.isActive()) {
            throw new IllegalArgumentException("Equipment is inactive: " + equipment.getId());
        }

        validateReadings(request.readings());

        // The equipment type is taken from the database, not trusted from the client.
        MlPredictionResponse ml = mlServiceClient.predict(
                equipment.getId(), equipment.getEquipmentType(), request.readings());

        if (!equipment.getId().equals(ml.equipmentId())
                || !equipment.getEquipmentType().equalsIgnoreCase(ml.equipmentType())) {
            throw new IllegalStateException("ML service returned a prediction for different equipment.");
        }

        SensorReading reading = readingRepository.save(
                new SensorReading(equipment, request.readings()));

        AnomalyPrediction prediction = predictionRepository.save(
                new AnomalyPrediction(reading, ml.status(), ml.anomalyScore(),
                        ml.threshold(), ml.model(), ml.note()));

        return new PredictionResult(
                reading.getId(), equipment.getId(), equipment.getEquipmentType(),
                equipment.getName(), reading.getReadings(), reading.getRecordedAt(),
                prediction.getId(), prediction.getStatus(), prediction.getAnomalyScore(),
                prediction.getThreshold(), prediction.getModel(), prediction.getNote());
    }

    public List<ReadingView> getRecentReadings(String equipmentId) {
        if (!equipmentRepository.existsById(equipmentId)) {
            throw new IllegalArgumentException("Equipment not found: " + equipmentId);
        }
        return readingRepository.findTop100ByEquipment_IdOrderByRecordedAtDesc(equipmentId)
                .stream()
                .map(r -> new ReadingView(r.getId(), r.getEquipment().getId(),
                        r.getEquipment().getEquipmentType(), r.getReadings(), r.getRecordedAt()))
                .toList();
    }

    private void validateReadings(Map<String, Double> readings) {
        if (readings.values().stream().anyMatch(v -> v == null || !Double.isFinite(v))) {
            throw new IllegalArgumentException("Sensor readings must contain only finite numbers.");
        }
    }
}
