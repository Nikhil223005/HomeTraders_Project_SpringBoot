package com.example.demo.Repos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entitys.Feedback;

public interface FeedbackRepo extends JpaRepository<Feedback, String> {
	List<Feedback> findAllByOrderByCreatedAtDesc();

	List<Feedback> findByUser_UidOrderByCreatedAtDesc(String userId);
}
