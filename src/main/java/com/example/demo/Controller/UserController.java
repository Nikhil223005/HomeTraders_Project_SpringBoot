package com.example.demo.Controller;

import java.util.UUID;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.service.EmailService;

import com.example.demo.ServiseLayer.UserInterface;
import com.example.demo.entitys.Users;

@RestController
@RequestMapping("/api")
public class UserController {

	@Autowired
	UserInterface ui;
	

	@Autowired
	EmailService emailService;


@PostMapping("/saveuser")
public String saveUser(@RequestBody Users user) {

    if (user.getUemail() == null || user.getUemail().isBlank()
            || user.getUpass() == null || user.getUpass().isBlank()) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST, "Email and password are required.");
    }

    if (user.getUpass().length() < 8) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST, "Password must contain at least 8 characters.");
    }

    if (user.getUcpass() != null && !user.getUpass().equals(user.getUcpass())) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST, "Passwords do not match.");
    }

    if (ui.findUserByEmail(user.getUemail().trim()).isPresent()) {
        throw new ResponseStatusException(
            HttpStatus.CONFLICT, "An account with this email already exists.");
    }

    user.setUid(UUID.randomUUID().toString());
    user.setUemail(user.getUemail().trim());

    ui.saveUser(user);

    try {
        emailService.sendRegistrationEmail(
            user.getUemail(),
            user.getUnmae()
        );
    } catch (Exception e) {
        System.err.println("Welcome email could not be sent: " + e.getMessage());
    }

    return "User registered successfully.";
}

	@PostMapping("/user/login")
	public Map<String, Object> login(@RequestBody Map<String, String> credentials) {
		String email = credentials.get("email");
		String password = credentials.get("password");
		if (email == null || email.isBlank() || password == null || password.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password are required.");
		}

		Users user = ui.authenticateUser(email.trim(), password)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
		Map<String, Object> profile = new LinkedHashMap<>();
		profile.put("id", user.getUid());
		profile.put("uid", user.getUid());
		profile.put("name", user.getUnmae());
		profile.put("mobile", user.getUmobile());
		profile.put("email", user.getUemail());
		profile.put("language", user.getPreferredLanguage() == null ? "en" : user.getPreferredLanguage());
		return Map.of("status", "success", "user", profile);
	}

	@PutMapping("/user/{id}/language")
	public Map<String, Object> updateLanguage(
			@PathVariable String id, @RequestBody Map<String, String> body) {
		String language = body.get("language");
		if (!"en".equals(language) && !"mr".equals(language)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Language must be en or mr.");
		}
		Users user = ui.findUserById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));
		user.setPreferredLanguage(language);
		ui.updateUser(user);
		return Map.of("language", language);
	}
}
