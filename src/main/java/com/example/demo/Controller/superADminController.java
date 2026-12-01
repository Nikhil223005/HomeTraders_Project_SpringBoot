package com.example.demo.Controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.ServiseLayer.AppliedAgency;
import com.example.demo.ServiseLayer.SubAdminService;
import com.example.demo.ServiseLayer.SuperAdminLayer;
import com.example.demo.Repos.EnquiryRepo;
import com.example.demo.Repos.FeedbackRepo;
import com.example.demo.entitys.AppliedAgroAgency;
import com.example.demo.entitys.Enquiry;
import com.example.demo.entitys.SubAdmin;
import com.example.demo.entitys.SuperAdmin;

import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/superadmin")
public class superADminController {

    @Autowired
    SuperAdminLayer as;
    
    @Autowired
     AppliedAgency sd;

    @Autowired
     SubAdminService subAdminService;

    @Autowired
    FeedbackRepo feedbackRepo;

    @Autowired
    EnquiryRepo enquiryRepo;

    // 1. Create Admin
    @PostMapping({"/save", "/admins"})
    public String saveAdmin(@RequestBody SuperAdmin admin) {
        if (admin.getSaEmail() == null || admin.getSaEmail().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is required.");
        }
        if (admin.getSaPass() == null || admin.getSaPass().length() < 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must contain at least 8 characters.");
        }
        admin.setSaEmail(admin.getSaEmail().trim());
        if (as.adminEmailExists(admin.getSaEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        admin.setSaId(UUID.randomUUID().toString());
        admin.setSaRole("ADMIN");
        as.saveAdmin(admin);
        return "Admin saved successfully";
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> data, HttpSession session) {
        String email = data.get("email");
        String password = data.get("password");
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password are required.");
        }

        Optional<SuperAdmin> superAdmin = as.getAdmin(email.trim(), password);
        if (superAdmin.isPresent()) {
            SuperAdmin admin = superAdmin.get();
            session.setAttribute("adminId", admin.getSaId());
            session.setAttribute("adminName", admin.getSaName());
            session.setAttribute("adminEmail", admin.getSaEmail());
            session.setAttribute("adminRole", "ADMIN");
            Map<String, Object> profile = new LinkedHashMap<>();
            profile.put("id", admin.getSaId());
            profile.put("name", admin.getSaName());
            profile.put("email", admin.getSaEmail());
            profile.put("role", "ADMIN");
            profile.put("saId", admin.getSaId());
            profile.put("saName", admin.getSaName());
            profile.put("saEmail", admin.getSaEmail());
            profile.put("saRole", admin.getSaRole());
            return Map.of("status", "success", "admin", profile);
        }

        Optional<SubAdmin> subAdmin = subAdminService.authenticateSubAdmin(email.trim(), password);
        if (subAdmin.isPresent()) {
            SubAdmin admin = subAdmin.get();
            session.setAttribute("adminId", admin.getSid());
            session.setAttribute("adminName", admin.getSname());
            session.setAttribute("adminEmail", admin.getSemail());
            session.setAttribute("adminRole", "SUB_ADMIN");
            Map<String, Object> profile = new LinkedHashMap<>();
            profile.put("id", admin.getSid());
            profile.put("name", admin.getSname());
            profile.put("email", admin.getSemail());
            profile.put("role", "SUB_ADMIN");
            profile.put("sid", admin.getSid());
            profile.put("sname", admin.getSname());
            profile.put("semail", admin.getSemail());
            profile.put("srole", "SUB_ADMIN");
            return Map.of("status", "success", "admin", profile);
        }

        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
    }

    @PutMapping("/password")
    public Map<String, String> changePassword(
            @RequestBody Map<String, String> data, HttpSession session) {
        String role = (String) session.getAttribute("adminRole");
        String id = (String) session.getAttribute("adminId");
        String currentPassword = data.get("currentPassword");
        String newPassword = data.get("newPassword");
        String confirmPassword = data.get("confirmPassword");
        if (role == null || id == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in again to change your password.");
        }
        if (newPassword == null || newPassword.length() < 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must contain at least 8 characters.");
        }
        if (!newPassword.equals(confirmPassword)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Passwords do not match.");
        }
        if (currentPassword == null || currentPassword.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is required.");
        }

        boolean updated;
        if ("SUB_ADMIN".equals(role)) {
            updated = subAdminService.changePassword(id, currentPassword, newPassword);
        } else if ("ADMIN".equals(role) || "SUPER_ADMIN".equals(role)) {
            updated = as.changePassword(id, currentPassword, newPassword);
        } else {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only admins and sub admins can change passwords.");
        }
        if (!updated) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Current password is incorrect.");
        }
        return Map.of("message", "Password changed successfully.");
    }
    
    @GetMapping("/getSession")
    public Map<String, Object> getSession(HttpSession session) {
        String name = (String) session.getAttribute("adminName");
        String role = (String) session.getAttribute("adminRole");
        if (name != null && role != null) {
            return Map.of("name", name, "role", role);
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Admin session expired. Please sign in again.");
    }
    
    
    // for the check the applied agency list and appord or not 
    
    @GetMapping("/checkAppliedAgency")
    public List<AppliedAgroAgency> checkagency(HttpSession session) {
        requireStaffSession(session);
        return sd.getallagency();
    }

    @GetMapping("/feedback")
    public List<Map<String, Object>> getFeedback(HttpSession session) {
        requireStaffSession(session);
        return feedbackRepo.findAllByOrderByCreatedAtDesc().stream().map(feedback -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", feedback.getFeedbackId());
            item.put("rating", feedback.getRating());
            item.put("comment", feedback.getComment());
            item.put("createdAt", feedback.getCreatedAt());
            item.put("userName", feedback.getUser().getUnmae());
            item.put("userEmail", feedback.getUser().getUemail());
            return item;
        }).toList();
    }

    @GetMapping("/enquiries")
    public List<Map<String, Object>> getEnquiries(HttpSession session) {
        requireStaffSession(session);
        return enquiryRepo.findAllByOrderByCreatedAtDesc().stream().map(this::toEnquiryResponse).toList();
    }

    @PatchMapping("/enquiries/{enquiryId}/status")
    public Map<String, Object> updateEnquiryStatus(
            @PathVariable String enquiryId, @RequestBody Map<String, String> data, HttpSession session) {
        requireAdminSession(session);
        String status = data.get("status");
        if (status == null || !List.of("OPEN", "RESOLVED").contains(status.trim().toUpperCase(Locale.ROOT))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enquiry status must be OPEN or RESOLVED.");
        }
        String reply = data.get("reply");
        reply = reply == null ? "" : reply.trim();
        if ("RESOLVED".equalsIgnoreCase(status.trim()) && reply.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Add a resolution note before closing the enquiry.");
        }
        if (reply.length() > 2000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Resolution notes must be 2000 characters or fewer.");
        }
        Enquiry enquiry = enquiryRepo.findById(enquiryId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Enquiry not found."));
        enquiry.setStatus(status.trim().toUpperCase(Locale.ROOT));
        enquiry.setReply(reply.isBlank() ? null : reply);
        return toEnquiryResponse(enquiryRepo.save(enquiry));
    }

    private Map<String, Object> toEnquiryResponse(Enquiry enquiry) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", enquiry.getEnquiryId());
        item.put("topic", enquiry.getTopic());
        item.put("message", enquiry.getMessage());
        item.put("status", enquiry.getStatus());
        item.put("reply", enquiry.getReply());
        item.put("createdAt", enquiry.getCreatedAt());
        item.put("name", enquiry.getName());
        item.put("email", enquiry.getEmail());
        item.put("farmer", enquiry.getName());
        item.put("userName", enquiry.getName());
        item.put("userEmail", enquiry.getEmail());
        return item;
    }

    private void requireStaffSession(HttpSession session) {
        Object role = session.getAttribute("adminRole");
        if (!"ADMIN".equals(role) && !"SUPER_ADMIN".equals(role) && !"SUB_ADMIN".equals(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sign in as an admin or sub admin to view this data.");
        }
    }

    private void requireAdminSession(HttpSession session) {
        Object role = session.getAttribute("adminRole");
        if (!"ADMIN".equals(role) && !"SUPER_ADMIN".equals(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only an admin or super admin can resolve enquiries.");
        }
    }
}
