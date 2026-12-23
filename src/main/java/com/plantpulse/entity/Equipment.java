package com.plantpulse.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Column;

@Entity
@Table(name = "equipment")
public class Equipment {

    @Id
    @Column(length = 40)
    private String id;

    @Column(nullable = false, unique = true, length = 60)
    private String equipmentType;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(length = 120)
    private String location;

    @Column(nullable = false)
    private boolean active = true;

    protected Equipment() {}

    public Equipment(String id, String equipmentType, String name, String location) {
        this.id = id;
        this.equipmentType = equipmentType;
        this.name = name;
        this.location = location;
        this.active = true;
    }

    public String getId() { return id; }
    public String getEquipmentType() { return equipmentType; }
    public String getName() { return name; }
    public String getLocation() { return location; }
    public boolean isActive() { return active; }
}
