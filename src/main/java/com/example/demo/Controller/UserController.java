package com.example.demo.Controller;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.Repos.PasswordResetTokenRepo;
import com.example.demo.ServiseLayer.UserInterface;
import com.example.demo.entitys.PasswordResetToken;
import com.example.demo.entitys.Users;
import com.example.demo.service.EmailService;

import jakarta.servlet.http.HttpSession;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api")
public class UserController {

	@Autowired
	UserInterface ui;
	

	@Autowired
	EmailService emailService;

	@Autowired
	PasswordResetTokenRepo passwordResetTokenRepo;

	@Value("${app.frontend-url:https://hometraders-project-springboot.netlify.app}")
	private String frontendUrl;

	private final SecureRandom secureRandom = new SecureRandom();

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
	public Map<String, Object> login(
			@RequestBody Map<String, String> credentials, HttpServletRequest request) {
		String email = credentials.get("email");
		String password = credentials.get("password");
		if (email == null || email.isBlank() || password == null || password.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password are required.");
		}

		Users user = ui.authenticateUser(email.trim(), password)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
		HttpSession session = request.getSession(true);
		request.changeSessionId();
		session.setAttribute("loggedInUserId", user.getUid());
		emailService.sendLoginNotification(user.getUemail(), user.getUnmae());
		Map<String, Object> profile = new LinkedHashMap<>();
		profile.put("id", user.getUid());
		profile.put("uid", user.getUid());
		profile.put("name", user.getUnmae());
		profile.put("mobile", user.getUmobile());
		profile.put("email", user.getUemail());
		profile.put("language", user.getPreferredLanguage() == null ? "en" : user.getPreferredLanguage());
		return Map.of("status", "success", "user", profile);
	}

	@PostMapping("/user/forgot-password")
	public Map<String, String> requestPasswordReset(@RequestBody Map<String, String> request) {
		String email = request.get("email");
		if (email == null || email.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is required.");
		}
		ui.findUserByEmail(email.trim()).ifPresent(user -> {
			byte[] randomBytes = new byte[32];
			secureRandom.nextBytes(randomBytes);
			String token = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);

			PasswordResetToken resetToken = new PasswordResetToken();
			resetToken.setTokenHash(hashToken(token));
			resetToken.setUserId(user.getUid());
			resetToken.setAccountType("USER");
			resetToken.setExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
			passwordResetTokenRepo.deleteByUserIdAndAccountType(user.getUid(), "USER");
			passwordResetTokenRepo.deleteByUserIdAndAccountType(user.getUid(), null);
			passwordResetTokenRepo.save(resetToken);

			String resetLink = frontendUrl.replaceAll("/+$", "") + "/reset-password?token=" + token;
			emailService.sendPasswordResetEmail(user.getUemail(), user.getUnmae(), resetLink);
		});
		return Map.of("message", "If an account exists for that email, a password reset link has been sent.");
	}

	@PostMapping("/user/reset-password")
	public Map<String, String> resetPassword(@RequestBody Map<String, String> request) {
		String token = request.get("token");
		String password = request.get("password");
		String confirmPassword = request.get("confirmPassword");
		validateNewPassword(password, confirmPassword);
		if (token == null || token.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password reset token is required.");
		}

		PasswordResetToken resetToken = passwordResetTokenRepo.findById(hashToken(token))
				.filter(saved -> saved.getExpiresAt().isAfter(Instant.now()))
				.filter(saved -> saved.getAccountType() == null || "USER".equals(saved.getAccountType()))
				.orElseThrow(() -> new ResponseStatusException(
						HttpStatus.BAD_REQUEST, "This password reset link is invalid or has expired."));
		ui.updatePassword(resetToken.getUserId(), password);
		passwordResetTokenRepo.deleteById(resetToken.getTokenHash());
		return Map.of("message", "Your password has been reset. You can now sign in.");
	}

	@PutMapping("/user/{id}/password")
	public Map<String, String> changePassword(
			@PathVariable String id, @RequestBody Map<String, String> request) {
		String currentPassword = request.get("currentPassword");
		String newPassword = request.get("newPassword");
		validateNewPassword(newPassword, request.get("confirmPassword"));
		if (currentPassword == null || currentPassword.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is required.");
		}
		if (!ui.changePassword(id, currentPassword, newPassword)) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Current password is incorrect.");
		}
		return Map.of("message", "Password changed successfully.");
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

	private void validateNewPassword(String password, String confirmPassword) {
		if (password == null || password.length() < 8
				|| password.getBytes(StandardCharsets.UTF_8).length > 72) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Password must contain at least 8 characters and be no longer than 72 bytes.");
		}
		if (!password.equals(confirmPassword)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Passwords do not match.");
		}
	}

	private String hashToken(String token) {
		try {
			byte[] digest = MessageDigest.getInstance("SHA-256")
					.digest(token.getBytes(StandardCharsets.UTF_8));
			return Base64.getEncoder().encodeToString(digest);
		} catch (NoSuchAlgorithmException e) {
			throw new IllegalStateException("SHA-256 is unavailable.", e);
		}
	}
	@GetMapping("/user/session")
	public Map<String, Object> getUserSession(HttpSession session) {
		Object savedUserId = session.getAttribute("loggedInUserId");
		if (!(savedUserId instanceof String userId)) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not signed in.");
		}
		Users user = ui.findUserById(userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not signed in."));
		return Map.of("status", "success", "user", buildUserProfile(user));
	}

	@PostMapping("/user/logout")
	public Map<String, String> logout(HttpSession session) {
		session.invalidate();
		return Map.of("status", "success", "message", "Signed out successfully.");
	}

	private Map<String, Object> buildUserProfile(Users user) {
		Map<String, Object> profile = new LinkedHashMap<>();
		profile.put("id", user.getUid());
		profile.put("uid", user.getUid());
		profile.put("name", user.getUnmae());
		profile.put("mobile", user.getUmobile());
		profile.put("email", user.getUemail());
		profile.put("language", user.getPreferredLanguage() == null ? "en" : user.getPreferredLanguage());
		return profile;
	}

}
