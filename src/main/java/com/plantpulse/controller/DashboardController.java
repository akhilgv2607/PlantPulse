package com.plantpulse.controller;

import org.springframework.web.bind.annotation.*;
import com.plantpulse.dto.DashboardSummary;
import com.plantpulse.service.DashboardService;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService service;

    public DashboardController(DashboardService service) {
        this.service = service;
    }

    @GetMapping("/summary")
    public DashboardSummary getSummary() {
        return service.getSummary();
    }
}
