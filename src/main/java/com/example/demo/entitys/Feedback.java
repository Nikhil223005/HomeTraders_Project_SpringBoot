package com.example.demo.entitys;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Column;

@Entity
public class Feedback {
    @Id
    private String feedbackId;
    @Column(length = 2000)
    private String comment;
    private int rating;
    private LocalDateTime createdAt;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private Users user;

	public String getFeedbackId() {
		return feedbackId;
	}

	public void setFeedbackId(String feedbackId) {
		this.feedbackId = feedbackId;
	}

	public String getComment() {
		return comment;
	}

	public void setComment(String comment) {
		this.comment = comment;
	}

	public int getRating() {
		return rating;
	}

	public void setRating(int rating) {
		this.rating = rating;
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

	@PrePersist
	public void setCreatedAtIfMissing() {
		if (createdAt == null) {
			createdAt = LocalDateTime.now();
		}
	}

	@Override
	public String toString() {
		return "Feedback [feedbackId=" + feedbackId + ", comment=" + comment + ", rating=" + rating + ", createdAt=" + createdAt + ", user=" + user
				+ "]";
	}
    
    
    
    
    
    
}
