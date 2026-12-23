package com.plantpulse.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.plantpulse.entity.Equipment;
import com.plantpulse.repository.EquipmentRepository;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedEquipment(EquipmentRepository repository) {
        return args -> {
            addIfMissing(repository, new Equipment(
                    "CAF_001", "COMBUSTION_AIR_FAN",
                    "Combustion Air Fan", "Reheating Furnace"));
            addIfMissing(repository, new Equipment(
                    "RF_001", "REHEATING_FURNACE",
                    "Reheating Furnace", "Special Bar Mill"));
            addIfMissing(repository, new Equipment(
                    "CF_001", "COOLING_FAN",
                    "Cooling Fan", "Cooling Bed"));
        };
    }

    private void addIfMissing(EquipmentRepository repository, Equipment equipment) {
        if (!repository.existsById(equipment.getId())) {
            repository.save(equipment);
        }
    }
}
