package com.plantpulse.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.plantpulse.entity.AnomalyPrediction;

public interface AnomalyPredictionRepository extends JpaRepository<AnomalyPrediction, Long> {
    List<AnomalyPrediction> findTop100ByStatusOrderByCreatedAtDesc(String status);
    long countByStatus(String status);
}
