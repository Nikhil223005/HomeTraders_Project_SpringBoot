package com.example.demo.entitys;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Column;

@Entity
public class SoilTestRequest {
	@Id
	private String id;
	private String userId;
	private String farmerName;
	private String location;
	private String crop;
	@Column(length = 2000)
	private String notes;
	private String status = "PENDING";
	private Double ph;
	private String nitrogen;
	private String phosphorus;
	private String potassium;
	@Column(length = 2000)
	private String recommendation;
	private String agencyName;
	private LocalDateTime createdAt;
	private LocalDateTime completedAt;

	@PrePersist
	public void initializeCreatedAt() {
		if (createdAt == null) createdAt = LocalDateTime.now();
		if (status == null || status.isBlank()) status = "PENDING";
	}

	public String getId() { return id; }
	public void setId(String id) { this.id = id; }
	public String getUserId() { return userId; }
	public void setUserId(String userId) { this.userId = userId; }
	public String getFarmerName() { return farmerName; }
	public void setFarmerName(String farmerName) { this.farmerName = farmerName; }
	public String getLocation() { return location; }
	public void setLocation(String location) { this.location = location; }
	public String getCrop() { return crop; }
	public void setCrop(String crop) { this.crop = crop; }
	public String getNotes() { return notes; }
	public void setNotes(String notes) { this.notes = notes; }
	public String getStatus() { return status; }
	public void setStatus(String status) { this.status = status; }
	public Double getPh() { return ph; }
	public void setPh(Double ph) { this.ph = ph; }
	public String getNitrogen() { return nitrogen; }
	public void setNitrogen(String nitrogen) { this.nitrogen = nitrogen; }
	public String getPhosphorus() { return phosphorus; }
	public void setPhosphorus(String phosphorus) { this.phosphorus = phosphorus; }
	public String getPotassium() { return potassium; }
	public void setPotassium(String potassium) { this.potassium = potassium; }
	public String getRecommendation() { return recommendation; }
	public void setRecommendation(String recommendation) { this.recommendation = recommendation; }
	public String getAgencyName() { return agencyName; }
	public void setAgencyName(String agencyName) { this.agencyName = agencyName; }
	public LocalDateTime getCreatedAt() { return createdAt; }
	public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
	public LocalDateTime getCompletedAt() { return completedAt; }
	public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
}
