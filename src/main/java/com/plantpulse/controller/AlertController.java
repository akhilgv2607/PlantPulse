package com.plantpulse.controller;

import java.util.List;
import org.springframework.web.bind.annotation.*;
import com.plantpulse.dto.AlertView;
import com.plantpulse.service.AlertService;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    private final AlertService service;

    public AlertController(AlertService service) {
        this.service = service;
    }

    @GetMapping
    public List<AlertView> getAlerts() {
        return service.getRecentAnomalies();
    }
}
