package com.example.demo.Controller;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import com.example.demo.Repos.AppliedAgencyRepo;
import com.example.demo.ServiseLayer.AppliedAgency;
import com.example.demo.ServiseLayer.SuperAdminLayer;
import com.example.demo.entitys.AppliedAgroAgency;

import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api")
public class AppliedAgencyController {
	
	@Autowired
	AppliedAgency agc;
	
    @Autowired
    SuperAdminLayer as;

    @Autowired
    AppliedAgencyRepo agencyRepo;

	@PostMapping("/agency")
	public ResponseEntity<Map<String, Object>> saveagency(@RequestBody Map<String, String> data) {
		String name = readText(data, "agencyName");
		String contact = readText(data, "contactName");
		String email = readText(data, "email").toLowerCase(Locale.ROOT);
		String phone = readText(data, "phone");
		String place = readText(data, "serviceArea");
		String note = readText(data, "description");
		String registrationNumber = readText(data, "registrationNumber");
		String expertise = readText(data, "expertise");
		String documentLink = readText(data, "documentLink");
		String password = data.getOrDefault("password", "");
		if (name.isBlank() || contact.isBlank() || email.isBlank() || phone.isBlank()
				|| place.isBlank() || note.isBlank() || registrationNumber.isBlank() || expertise.isBlank() || password.length() < 8
				|| password.getBytes(StandardCharsets.UTF_8).length > 72 || !validPhone(phone)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Complete all agency fields, enter a valid phone number, and use a password with at least 8 characters.");
		}
		if (name.length() > 150 || contact.length() > 150 || email.length() > 254
				|| phone.length() > 30 || place.length() > 200 || note.length() > 1000
				|| registrationNumber.length() > 120 || expertise.length() > 1000 || documentLink.length() > 2000) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "One or more agency fields are too long.");
		}
		if (!documentLink.isBlank() && !documentLink.matches("^https?://.{1,1990}$")) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Provide a valid HTTP or HTTPS certificate link.");
		}
		if (agencyRepo.findByAaemailIgnoreCase(email).isPresent()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "An agency application already uses this email.");
		}
		AppliedAgroAgency agency = new AppliedAgroAgency();
		agency.setAaid(UUID.randomUUID().toString());
		agency.setAaname(name);
		agency.setAacontact(contact);
		agency.setAaemail(email);
		agency.setAamobile(phone);
		agency.setAaplace(place);
		agency.setAanote(note);
		agency.setRegistrationNumber(registrationNumber);
		agency.setExpertise(expertise);
		agency.setDocumentLink(documentLink);
		agency.setAaStatus("PENDING");
		agency.setPasswordHash(new BCryptPasswordEncoder().encode(password));
		agc.saveagency(agency);
		return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
				"message", "Agency application submitted for review.",
				"applicationId", agency.getAaid(),
				"status", agency.getAaStatus()));
	}

	@PostMapping("/agency/login")
	public Map<String, Object> agencyLogin(@RequestBody Map<String, String> data, HttpSession session) {
		String email = readText(data, "email");
		String password = data.getOrDefault("password", "");
		AppliedAgroAgency agency = agencyRepo.findByAaemailIgnoreCase(email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid agency email or password."));
		if (!"APPROVED".equalsIgnoreCase(agency.getAaStatus())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Agency access is available after admin approval.");
		}
		if (agency.getPasswordHash() == null
				|| !new BCryptPasswordEncoder().matches(password, agency.getPasswordHash())) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid agency email or password.");
		}
		session.setAttribute("adminRole", "AGENCY");
		session.setAttribute("agencyId", agency.getAaid());
		session.setAttribute("agencyName", agency.getAaname());
		return Map.of("id", agency.getAaid(), "name", agency.getAaname(), "role", "AGENCY");
	}

	@GetMapping("/agency/session")
	public Map<String, Object> agencySession(HttpSession session) {
		if (!"AGENCY".equals(session.getAttribute("adminRole"))) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Agency session expired. Please sign in again.");
		}
		return Map.of("id", session.getAttribute("agencyId"), "name", session.getAttribute("agencyName"), "role", "AGENCY");
	}

	@PostMapping("/agency/logout")
	public Map<String, String> agencyLogout(HttpSession session) {
		if ("AGENCY".equals(session.getAttribute("adminRole"))) session.invalidate();
		return Map.of("message", "Agency signed out.");
	}

	private String readText(Map<String, String> data, String key) {
		String value = data.get(key);
		return value == null ? "" : value.trim();
	}

	private boolean validPhone(String phone) {
		long digits = phone.chars().filter(Character::isDigit).count();
		return phone.matches("^[+0-9() .-]{7,30}$") && digits >= 7 && digits <= 15;
	}
	
	
    @PatchMapping("/agency-applications/{applicationId}/status")
    public ResponseEntity<Map<String, Object>> reviewAgencyApplication(
            @PathVariable String applicationId,
            @RequestBody Map<String, String> review,
            HttpSession session) {
        Object role = session.getAttribute("adminRole");
        if (!"ADMIN".equals(role) && !"SUPER_ADMIN".equals(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only a super admin can review agency applications");
        }

        String status = review.get("status");
        AppliedAgroAgency application = agc.reviewAgencyApplication(
                applicationId, status, review.get("rejectionNote"));
        String decision = application.getAaStatus().toUpperCase(Locale.ROOT);
        String message = "APPROVED".equals(decision)
                ? "Agency added and activated successfully."
                : "Agency application rejected successfully.";

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", message);
        response.put("application", application);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/agency-applications/{applicationId}/agency")
    public Map<String, String> deleteApprovedAgency(
            @PathVariable String applicationId, HttpSession session) {
        Object role = session.getAttribute("adminRole");
        if (!"ADMIN".equals(role) && !"SUPER_ADMIN".equals(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only a super admin can remove an approved agency.");
        }
        AppliedAgroAgency application = agc.deleteApprovedAgency(applicationId);
        return Map.of("message", "Approved agency removed.", "applicationId", application.getAaid());
    }
	
	
	
}
