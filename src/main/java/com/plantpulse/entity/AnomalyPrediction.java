package com.plantpulse.entity;

import java.time.Instant;

import jakarta.persistence.*;

@Entity
@Table(name = "anomaly_predictions")
public class AnomalyPrediction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reading_id", nullable = false, unique = true)
    private SensorReading reading;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(name = "anomaly_score", nullable = false)
    private double anomalyScore;

    @Column(nullable = false)
    private double threshold;

    @Column(nullable = false, length = 60)
    private String model;

    @Column(length = 500)
    private String note;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected AnomalyPrediction() {}

    public AnomalyPrediction(SensorReading reading, String status, double anomalyScore,
                             double threshold, String model, String note) {
        this.reading = reading;
        this.status = status;
        this.anomalyScore = anomalyScore;
        this.threshold = threshold;
        this.model = model;
        this.note = note;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public SensorReading getReading() { return reading; }
    public String getStatus() { return status; }
    public double getAnomalyScore() { return anomalyScore; }
    public double getThreshold() { return threshold; }
    public String getModel() { return model; }
    public String getNote() { return note; }
    public Instant getCreatedAt() { return createdAt; }
}
