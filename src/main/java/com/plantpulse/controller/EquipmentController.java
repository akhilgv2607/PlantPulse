package com.plantpulse.controller;

import java.util.List;
import org.springframework.web.bind.annotation.*;
import com.plantpulse.entity.Equipment;
import com.plantpulse.service.EquipmentService;

@RestController
@RequestMapping("/api/equipment")
public class EquipmentController {

    private final EquipmentService service;

    public EquipmentController(EquipmentService service) {
        this.service = service;
    }

    @GetMapping
    public List<Equipment> getEquipment() {
        return service.getAll();
    }
}
