package com.example.demo.Controller;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.Repos.AppliedAgencyRepo;
import com.example.demo.Repos.PasswordResetTokenRepo;
import com.example.demo.Repos.SubAdminRepo;
import com.example.demo.Repos.superadminrepo;
import com.example.demo.entitys.AppliedAgroAgency;
import com.example.demo.entitys.PasswordResetToken;
import com.example.demo.entitys.SubAdmin;
import com.example.demo.entitys.SuperAdmin;
import com.example.demo.service.EmailService;
import com.nimbusds.jose.util.StandardCharset;

@RestController 
@RequestMapping ("/api/auth")
public class StaffPasswordResetController {

	private static final String RESET_MESSAGE =
			"If an account exists for that email, a password reset link has been sent.";

	private final AppliedAgencyRepo agencyRepo;
	private final PasswordResetTokenRepo passwordResetTokenRepo;
	private final SubAdminRepo subAdminRepo;
	private final superadminrepo superAdminRepo;
	private final EmailService emailService;
	private final BCryptPasswordEncoder  passwordEncoder = new BCryptPasswordEncoder();
	private final SecureRandom  secureRandom = new SecureRandom();

	@Value ("${app.frontend-url:https://hometraders-project-springboot.netlify.app}")
	private String frontendUrl;

	public StaffPasswordResetController(
			AppliedAgencyRepo agencyRepo,
			PasswordResetTokenRepo passwordResetTokenRepo,
			SubAdminRepo subAdminRepo,
			superadminrepo superAdminRepo,
			EmailService emailService) {
		this.agencyRepo = agencyRepo;
		this.passwordResetTokenRepo = passwordResetTokenRepo;
		this.subAdminRepo = subAdminRepo;
		this.superAdminRepo = superAdminRepo;
		this.emailService = emailService;
	}

	@PostMapping ("/forgot-password")
	public Map <String, String> requestPasswordReset(@RequestBody Map<String, String> request) {
		String email = request.getOrDefault("email", "").trim();
		String accountType = request.getOrDefault("accountType", "").trim().toUpperCase();
		if (email.isBlank() || email.length() > 254
				|| !("STAFF".equals(accountType) || "AGENCY".equals(accountType))) {
			throw new ResponseStatusException (HttpStatus .BAD_REQUEST, "Enter a valid email address.");
		}

		if ("AGENCY".equals(accountType)) {
			agencyRepo.findByAaemailIgnoreCase(email).ifPresent(agency ->
					createResetRequest(agency.getAaid(), "AGENCY", agency.getAaemail(), agency.getAaname()));
		} else {
			SuperAdmin  admin = superAdminRepo.findBySaEmailIgnoreCase(email).orElse(null);
			if (admin != null) {
				createResetRequest(admin.getSaId(), "ADMIN", admin.getSaEmail(), admin.getSaName());
			} else {
				subAdminRepo.findBySemailIgnoreCase(email).ifPresent(subAdmin ->
						createResetRequest(subAdmin.getSid(), "SUB_ADMIN", subAdmin.getSemail(), subAdmin.getSname()));
			}
		}
		return Map.of("message", RESET_MESSAGE);
	}

	@PostMapping("/reset-password")
	public Map<String, String> resetPassword(@RequestBody Map<String, String> request) {
		String token = request.getOrDefault("token", "");
		String password = request.get("password");
		String confirmPassword = request.get("confirmPassword");
		validateNewPassword(password, confirmPassword);
		if (token.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password reset token is required.");
		}

		PasswordResetToken resetToken = passwordResetTokenRepo.findById(hashToken(token))
				.filter(saved -> saved.getExpiresAt().isAfter(Instant.now()))
				.orElseThrow(() -> new ResponseStatusException(
						HttpStatus.BAD_REQUEST, "This password reset link is invalid or has expired."));
		String accountType = resetToken.getAccountType();
		if (accountType == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This password reset link is invalid.");
		}

		switch (accountType) {
			case "ADMIN" -> {
				SuperAdmin admin = superAdminRepo.findById(resetToken.getUserId())
						.orElseThrow(() -> invalidResetLink());
				admin.setSaPass(passwordEncoder.encode(password));
				superAdminRepo.save(admin);
			}
			case "SUB_ADMIN" -> {
				SubAdmin  subAdmin = subAdminRepo.findById(resetToken.getUserId())
						.orElseThrow(() -> invalidResetLink());
				subAdmin.setSpass(passwordEncoder.encode(password));
				subAdmin.setScpass(null);
				subAdminRepo.save(subAdmin);
			}
			case "AGENCY" -> {
				AppliedAgroAgency  agency = agencyRepo.findById(resetToken.getUserId())
						.orElseThrow(() -> invalidResetLink());
				agency.setPasswordHash(passwordEncoder.encode(password));
				agencyRepo.save(agency);
			}
			default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This password reset link is invalid.");
		}

		passwordResetTokenRepo.deleteByUserIdAndAccountType(resetToken.getUserId(), accountType);
		return Map.of("message", "Your password has been reset. You can now sign in.");
	}

	private void createResetRequest(String accountId, String accountType, String email, String name) {
		byte[] randomBytes = new byte[32];
		secureRandom.nextBytes(randomBytes);
		String token = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);

		PasswordResetToken resetToken = new PasswordResetToken();
		resetToken.setTokenHash(hashToken(token));
		resetToken.setUserId(accountId);
		resetToken.setAccountType(accountType);
		resetToken.setExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
		passwordResetTokenRepo.deleteByUserIdAndAccountType(accountId, accountType);
		passwordResetTokenRepo.save(resetToken);

		String resetLink = frontendUrl.replaceAll("/+$", "")
				+ "/reset-password?token=" + token + "&accountType=" + accountType.toLowerCase();
		emailService.sendPasswordResetEmail(email, name, resetLink);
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

	private ResponseStatusException invalidResetLink() {
		return new ResponseStatusException(HttpStatus.BAD_REQUEST, "This password reset link is invalid.");
	}

	private String hashToken(String token) {
		try {
			byte[] digest = MessageDigest.getInstance("SHA-256")
					.digest(token.getBytes(StandardCharset.UTF_8));
			return Base64 .getEncoder().encodeToString(digest);
		} catch (NoSuchAlgorithmException error) {
			throw new IllegalStateException("SHA-256 is unavailable.", error);
		}
	}
}
