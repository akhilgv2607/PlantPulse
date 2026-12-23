package com.plantpulse.service;

import java.util.List;
import org.springframework.stereotype.Service;
import com.plantpulse.entity.Equipment;
import com.plantpulse.repository.EquipmentRepository;

@Service
public class EquipmentService {

    private final EquipmentRepository repository;

    public EquipmentService(EquipmentRepository repository) {
        this.repository = repository;
    }

    public List<Equipment> getAll() {
        return repository.findAll();
    }

    public Equipment getById(String id) {
        return repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Equipment not found: " + id));
    }
}
