
package com.plantpulse.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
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
    
    
    @Query(value = """
            SELECT
                e.id,
                e.name,
                COUNT(*) FILTER (WHERE ap.status = 'ANOMALY') AS anomaly_count,
                COUNT(*) FILTER (WHERE ap.status = 'NORMAL') AS normal_count
            FROM anomaly_predictions ap
            JOIN sensor_readings sr ON sr.id = ap.reading_id
            JOIN equipment e ON e.id = sr.equipment_id
            GROUP BY e.id, e.name
            ORDER BY e.name
            """, nativeQuery = true)
        List<Object[]> getEquipmentAnalytics();

        @Query("""
            SELECT ap.status, COUNT(ap.id)
            FROM AnomalyPrediction ap
            GROUP BY ap.status
            """)
        List<Object[]> getPredictionDistribution();

        @Query(value = """
            SELECT
                date_trunc('hour', created_at) AS time_bucket,
                COUNT(*) FILTER (WHERE status = 'ANOMALY') AS anomaly_count,
                COUNT(*) FILTER (WHERE status = 'NORMAL') AS normal_count
            FROM anomaly_predictions
            WHERE created_at >= NOW() - INTERVAL '24 hours'
            GROUP BY time_bucket
            ORDER BY time_bucket
            """, nativeQuery = true)
        List<Object[]> getHourlyAnalytics();

    long countByStatus(String status);
}