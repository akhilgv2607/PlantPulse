package com.plantpulse.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.plantpulse.entity.Equipment;

public interface EquipmentRepository extends JpaRepository<Equipment, String> {
}
