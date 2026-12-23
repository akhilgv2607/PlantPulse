package com.plantpulse.entity;

import java.time.Instant;
import java.util.Map;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.*;

@Entity
@Table(name = "sensor_readings")
public class SensorReading {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "equipment_id", nullable = false)
    private Equipment equipment;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "readings", nullable = false, columnDefinition = "jsonb")
    private Map<String, Double> readings;

    @Column(name = "recorded_at", nullable = false)
    private Instant recordedAt;

    protected SensorReading() {}

    public SensorReading(Equipment equipment, Map<String, Double> readings) {
        this.equipment = equipment;
        this.readings = readings;
        this.recordedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Equipment getEquipment() { return equipment; }
    public Map<String, Double> getReadings() { return readings; }
    public Instant getRecordedAt() { return recordedAt; }
}
