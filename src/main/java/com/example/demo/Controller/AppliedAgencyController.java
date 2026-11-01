package com.example.demo.Controller;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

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
    
  

	
	@PostMapping("/agency")
	public String saveagency(@RequestBody AppliedAgroAgency ag) {
		ag.setAaid(UUID.randomUUID().toString());
		agc.saveagency(ag);
		return "Agency for Applied";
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
	
	
	
}
