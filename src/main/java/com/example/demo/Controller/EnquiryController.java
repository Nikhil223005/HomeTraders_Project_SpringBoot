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

import com.example.demo.Repos.EnquiryRepo;
import com.example.demo.Repos.UserRepo;
import com.example.demo.entitys.Enquiry;
import com.example.demo.entitys.Users;

@RestController
@RequestMapping("/api")
public class EnquiryController {

	@Autowired
	private EnquiryRepo enquiryRepo;

	@Autowired
	private UserRepo userRepo;

	@PostMapping({"/enquiry", "/saveenq"})
	public Map<String, Object> saveEnquiry(@RequestBody Map<String, Object> data) {
		String message = readText(data, "message");
		String topic = readText(data, "topic");
		if (message.isBlank() || message.length() > 5000 || topic.isBlank() || topic.length() > 150) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A topic and message of up to 5000 characters are required.");
		}

		Enquiry enquiry = new Enquiry();
		enquiry.setEnquiryId(UUID.randomUUID().toString());
		enquiry.setTopic(topic);
		enquiry.setMessage(message);
		enquiry.setName(readText(data, "name"));
		enquiry.setEmail(readText(data, "email"));
		enquiry.setStatus("OPEN");
		enquiry.setCreatedAt(LocalDateTime.now());

		String userId = readText(data, "userId");
		if (!userId.isBlank()) {
			Users user = userRepo.findById(userId)
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User account not found."));
			enquiry.setUser(user);
			if (enquiry.getName().isBlank()) {
				enquiry.setName(user.getUnmae());
			}
			if (enquiry.getEmail().isBlank()) {
				enquiry.setEmail(user.getUemail());
			}
		}
		if (enquiry.getName().length() > 150 || enquiry.getEmail().length() > 254) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name or email is too long.");
		}
		return toResponse(enquiryRepo.save(enquiry));
	}

	@GetMapping("/enquiry/user/{userId}")
	public List<Map<String, Object>> getUserEnquiries(@PathVariable String userId) {
		if (!userRepo.existsById(userId)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User account not found.");
		}
		return enquiryRepo.findByUser_UidOrderByCreatedAtDesc(userId).stream()
				.map(this::toResponse)
				.toList();
	}

	private String readText(Map<String, Object> data, String key) {
		Object value = data.get(key);
		return value == null ? "" : value.toString().trim();
	}

	private Map<String, Object> toResponse(Enquiry enquiry) {
		Map<String, Object> response = new LinkedHashMap<>();
		response.put("id", enquiry.getEnquiryId());
		response.put("topic", enquiry.getTopic());
		response.put("message", enquiry.getMessage());
		response.put("status", enquiry.getStatus());
		response.put("reply", enquiry.getReply());
		response.put("createdAt", enquiry.getCreatedAt());
		response.put("name", enquiry.getName());
		response.put("email", enquiry.getEmail());
		response.put("farmer", enquiry.getName());
		response.put("userName", enquiry.getName());
		response.put("userEmail", enquiry.getEmail());
		return response;
	}
}
