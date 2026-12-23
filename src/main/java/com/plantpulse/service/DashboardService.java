package com.plantpulse.service;

import org.springframework.stereotype.Service;
import com.plantpulse.dto.DashboardSummary;
import com.plantpulse.repository.*;

@Service
public class DashboardService {

    private final EquipmentRepository equipmentRepository;
    private final SensorReadingRepository readingRepository;
    private final AnomalyPredictionRepository predictionRepository;

    public DashboardService(EquipmentRepository equipmentRepository,
                            SensorReadingRepository readingRepository,
                            AnomalyPredictionRepository predictionRepository) {
        this.equipmentRepository = equipmentRepository;
        this.readingRepository = readingRepository;
        this.predictionRepository = predictionRepository;
    }

    public DashboardSummary getSummary() {
        return new DashboardSummary(
                equipmentRepository.count(),
                readingRepository.count(),
                predictionRepository.countByStatus("ANOMALY"),
                predictionRepository.countByStatus("NORMAL")
        );
    }
}
