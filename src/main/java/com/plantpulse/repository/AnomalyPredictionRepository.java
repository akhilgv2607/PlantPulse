
package com.plantpulse.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

import com.plantpulse.entity.AnomalyPrediction;

public interface AnomalyPredictionRepository
        extends JpaRepository<AnomalyPrediction, Long> {

    @EntityGraph(attributePaths = {"reading", "reading.equipment"})
    List<AnomalyPrediction> findTop100ByStatusOrderByCreatedAtDesc(
            String status
    );

    @EntityGraph(attributePaths = {"reading", "reading.equipment"})
    Optional<AnomalyPrediction>
    findTopByReading_Equipment_IdOrderByCreatedAtDesc(String equipmentId);

    long countByStatus(String status);
}