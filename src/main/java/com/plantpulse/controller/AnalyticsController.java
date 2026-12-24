
package com.plantpulse.controller;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.plantpulse.repository.AnomalyPredictionRepository;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnomalyPredictionRepository repository;

    public AnalyticsController(AnomalyPredictionRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public Map<String, Object> getAnalytics() {

        Map<String, Object> response = new HashMap<>();

        // 1. Normal vs Anomaly distribution
        long normal = 0;
        long anomaly = 0;

        for (Object[] row : repository.getPredictionDistribution()) {
            String status = (String) row[0];
            long count = ((Number) row[1]).longValue();

            if ("NORMAL".equals(status)) {
                normal = count;
            } else if ("ANOMALY".equals(status)) {
                anomaly = count;
            }
        }

        response.put("distribution", Map.of(
                "normal", normal,
                "anomaly", anomaly
        ));

        // 2. Equipment-wise analytics
        List<Map<String, Object>> equipmentStats = new ArrayList<>();

        for (Object[] row : repository.getEquipmentAnalytics()) {
            Map<String, Object> item = new HashMap<>();

            item.put("equipmentId", row[0]);
            item.put("equipmentName", row[1]);
            item.put("anomalyCount", ((Number) row[2]).longValue());
            item.put("normalCount", ((Number) row[3]).longValue());

            equipmentStats.add(item);
        }

        response.put("equipmentStats", equipmentStats);

        // 3. Hourly analytics (last 24 hours)
        List<Map<String, Object>> hourlyStats = new ArrayList<>();

        for (Object[] row : repository.getHourlyAnalytics()) {
            Map<String, Object> item = new HashMap<>();

            Object bucket = row[0];

				Instant timestamp;
				
				if (bucket instanceof Instant) {
				    timestamp = (Instant) bucket;
				} else if (bucket instanceof Timestamp) {
				    timestamp = ((Timestamp) bucket).toInstant();
				} else {
				    throw new IllegalStateException(
				        "Unexpected timestamp type: " + bucket.getClass()
				    );
				}
            item.put("time", timestamp.toString());
            item.put("anomalyCount", ((Number) row[1]).longValue());
            item.put("normalCount", ((Number) row[2]).longValue());

            hourlyStats.add(item);
        }

        response.put("hourlyStats", hourlyStats);

        return response;
    }
}
