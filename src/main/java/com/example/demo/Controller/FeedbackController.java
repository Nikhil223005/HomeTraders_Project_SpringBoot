package com.example.demo.Controller;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.Repos.FeedbackRepo;
import com.example.demo.Repos.UserRepo;
import com.example.demo.entitys.Feedback;
import com.example.demo.entitys.Users;

@RestController
@RequestMapping("/api")
public class FeedbackController {

	@Autowired
	private FeedbackRepo feedbackRepo;

	@Autowired
	private UserRepo userRepo;

	@PostMapping("/feedback")
	public Map<String, Object> submitFeedback(@RequestBody Map<String, Object> data) {
		Object userIdValue = data.get("userId");
		Object ratingValue = data.get("rating");
		Object commentValue = data.get("comment");
		if (userIdValue == null || ratingValue == null || commentValue == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User, rating, and feedback comment are required.");
		}

		int rating;
		try {
			rating = Integer.parseInt(ratingValue.toString());
		} catch (NumberFormatException exception) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rating must be a whole number from 1 to 5.");
		}
		String comment = commentValue.toString().trim();
		if (rating < 1 || rating > 5 || comment.isBlank() || comment.length() > 2000) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter feedback of up to 2000 characters and a rating from 1 to 5.");
		}

		Users user = userRepo.findById(userIdValue.toString())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User account not found."));
		Feedback feedback = new Feedback();
		feedback.setFeedbackId(UUID.randomUUID().toString());
		feedback.setUser(user);
		feedback.setRating(rating);
		feedback.setComment(comment);
		feedback.setCreatedAt(LocalDateTime.now());
		return toFeedbackResponse(feedbackRepo.save(feedback));
	}

	@GetMapping("/feedback/user/{userId}")
	public List<Map<String, Object>> getUserFeedback(@PathVariable String userId) {
		if (!userRepo.existsById(userId)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User account not found.");
		}
		return feedbackRepo.findByUser_UidOrderByCreatedAtDesc(userId).stream()
				.map(this::toFeedbackResponse)
				.toList();
	}

	private Map<String, Object> toFeedbackResponse(Feedback feedback) {
		Map<String, Object> response = new LinkedHashMap<>();
		response.put("id", feedback.getFeedbackId());
		response.put("rating", feedback.getRating());
		response.put("comment", feedback.getComment());
		response.put("createdAt", feedback.getCreatedAt());
		response.put("userName", feedback.getUser().getUnmae());
		response.put("userEmail", feedback.getUser().getUemail());
		return response;
	}
}
