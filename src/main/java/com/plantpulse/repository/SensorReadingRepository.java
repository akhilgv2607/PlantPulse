package com.plantpulse.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.plantpulse.entity.SensorReading;

public interface SensorReadingRepository extends JpaRepository<SensorReading, Long> {
    List<SensorReading> findTop100ByEquipment_IdOrderByRecordedAtDesc(String equipmentId);
    long countByEquipment_Id(String equipmentId);
}
