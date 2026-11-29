package com.example.demo.entitys;


import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import java.time.LocalDateTime;
import java.time.LocalDate;
import jakarta.persistence.Column;

@Entity
public class TraineeApplication {

	   @Id
	    private String applicationId;
	    private String courseName;
	    private String location;
	    private String farmerName;
	    private String phone;
	    private LocalDate batchDate;
	    private String farmSize;
	    @Column(length = 2000)
	    private String message;
	    private String status;
	    private LocalDateTime createdAt;
	    private String paymentStatus;
	    private String paymentMethod;
	    private String paymentReference;
	    private Integer feeAmount;

	    @ManyToOne
	    @JoinColumn(name = "user_id")
	    private Users user;

		public String getApplicationId() {
			return applicationId;
		}

		public void setApplicationId(String applicationId) {
			this.applicationId = applicationId;
		}

		public String getCourseName() {
			return courseName;
		}

		public void setCourseName(String courseName) {
			this.courseName = courseName;
		}

		public String getStatus() {
			return status;
		}

		public void setStatus(String status) {
			this.status = status;
		}

		public String getLocation() {
			return location;
		}

		public void setLocation(String location) {
			this.location = location;
		}

		public String getFarmerName() { return farmerName; }
		public void setFarmerName(String farmerName) { this.farmerName = farmerName; }
		public String getPhone() { return phone; }
		public void setPhone(String phone) { this.phone = phone; }
		public LocalDate getBatchDate() { return batchDate; }
		public void setBatchDate(LocalDate batchDate) { this.batchDate = batchDate; }
		public String getFarmSize() { return farmSize; }
		public void setFarmSize(String farmSize) { this.farmSize = farmSize; }
		public String getPaymentStatus() { return paymentStatus; }
		public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }
		public String getPaymentMethod() { return paymentMethod; }
		public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
		public String getPaymentReference() { return paymentReference; }
		public void setPaymentReference(String paymentReference) { this.paymentReference = paymentReference; }
		public Integer getFeeAmount() { return feeAmount; }
		public void setFeeAmount(Integer feeAmount) { this.feeAmount = feeAmount; }

		public String getMessage() {
			return message;
		}

		public void setMessage(String message) {
			this.message = message;
		}

		public LocalDateTime getCreatedAt() {
			return createdAt;
		}

		public void setCreatedAt(LocalDateTime createdAt) {
			this.createdAt = createdAt;
		}

		public Users getUser() {
			return user;
		}

		public void setUser(Users user) {
			this.user = user;
		}
	    
	    
}
