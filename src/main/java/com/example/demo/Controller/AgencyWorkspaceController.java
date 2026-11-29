package com.example.demo.Controller;

import java.time.LocalDateTime;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.net.URI;
import java.net.URISyntaxException;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.Repos.AppliedAgencyRepo;
import com.example.demo.Repos.FertilizerGuidanceRepo;
import com.example.demo.Repos.SoilTestRequestRepo;
import com.example.demo.Repos.TraineeApplicationRepo;
import com.example.demo.Repos.UserRepo;
import com.example.demo.entitys.AppliedAgroAgency;
import com.example.demo.entitys.FertilizerGuidance;
import com.example.demo.entitys.SoilTestRequest;
import com.example.demo.entitys.TraineeApplication;
import com.example.demo.entitys.Users;

import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api")
public class AgencyWorkspaceController {
	private final TraineeApplicationRepo trainingRepo;
	private final SoilTestRequestRepo soilRepo;
	private final FertilizerGuidanceRepo fertilizerRepo;
	private final UserRepo userRepo;
	private final AppliedAgencyRepo agencyRepo;

	public AgencyWorkspaceController(
			TraineeApplicationRepo trainingRepo,
			SoilTestRequestRepo soilRepo,
			FertilizerGuidanceRepo fertilizerRepo,
			UserRepo userRepo,
			AppliedAgencyRepo agencyRepo) {
		this.trainingRepo = trainingRepo;
		this.soilRepo = soilRepo;
		this.fertilizerRepo = fertilizerRepo;
		this.userRepo = userRepo;
		this.agencyRepo = agencyRepo;
	}

	@PostMapping("/training")
	public Map<String, Object> submitTraining(@RequestBody Map<String, String> data) {
		String userId = text(data, "userId");
		Users user = userRepo.findById(userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User account not found."));
		String program = text(data, "program");
		String location = text(data, "location");
		String message = text(data, "message");
		String farmerName = text(data, "farmerName");
		String phone = text(data, "phone");
		String batchDate = text(data, "batchDate");
		String farmSize = text(data, "farmSize");
		String paymentMethod = text(data, "paymentMethod").toUpperCase();
		if (program.isBlank() || location.isBlank() || program.length() > 200
				|| location.length() > 200 || message.length() > 2000 || farmerName.isBlank()
				|| farmerName.length() > 150 || phone.isBlank() || phone.length() > 30
				|| farmSize.isBlank() || farmSize.length() > 100
				|| !validPhone(phone) || !List.of("UPI", "CARD", "NET_BANKING").contains(paymentMethod)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Complete all training application fields with a valid simulated payment method.");
		}
		BigDecimal parsedFarmSize;
		try {
			parsedFarmSize = new BigDecimal(farmSize);
		} catch (NumberFormatException exception) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid farm size in acres.");
		}
		if (parsedFarmSize.signum() <= 0 || parsedFarmSize.compareTo(new BigDecimal("100000")) > 0) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Farm size must be greater than zero and no more than 100,000 acres.");
		}
		LocalDate selectedBatchDate;
		try {
			selectedBatchDate = LocalDate.parse(batchDate);
		} catch (DateTimeParseException exception) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a valid training batch date.");
		}
		if (selectedBatchDate.isBefore(LocalDate.now())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a training batch date that has not passed.");
		}
		TraineeApplication application = new TraineeApplication();
		application.setApplicationId(UUID.randomUUID().toString());
		application.setCourseName(program);
		application.setLocation(location);
		application.setFarmerName(farmerName);
		application.setPhone(phone);
		application.setBatchDate(selectedBatchDate);
		application.setFarmSize(farmSize);
		application.setMessage(message);
		application.setStatus("PENDING");
		application.setCreatedAt(LocalDateTime.now());
		application.setFeeAmount(500);
		application.setPaymentStatus("SIMULATED");
		application.setPaymentMethod(paymentMethod);
		application.setPaymentReference("DEMO-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
		application.setUser(user);
		return trainingResponse(trainingRepo.save(application));
	}

	@GetMapping("/training/user/{userId}")
	public List<Map<String, Object>> userTraining(@PathVariable String userId) {
		if (!userRepo.existsById(userId)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User account not found.");
		}
		return trainingRepo.findByUser_Uid(userId).stream().map(this::trainingResponse).toList();
	}

	@GetMapping("/agency/training-applications")
	public List<Map<String, Object>> agencyTraining(HttpSession session) {
		requireAgency(session);
		return trainingRepo.findAllByOrderByCreatedAtDesc().stream().map(this::trainingResponse).toList();
	}

	@PatchMapping("/agency/training-applications/{id}/status")
	public Map<String, Object> updateTraining(
			@PathVariable String id, @RequestBody Map<String, String> data, HttpSession session) {
		requireAgency(session);
		String status = text(data, "status").toUpperCase();
		if (!List.of("APPROVED", "DECLINED", "COMPLETED").contains(status)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Training status must be approved, declined, or completed.");
		}
		TraineeApplication application = trainingRepo.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Training application not found."));
		application.setStatus(status);
		return trainingResponse(trainingRepo.save(application));
	}

	@PostMapping("/soil-tests")
	public SoilTestRequest submitSoilTest(@RequestBody Map<String, String> data) {
		String userId = text(data, "userId");
		Users user = userRepo.findById(userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User account not found."));
		String location = text(data, "location");
		String crop = text(data, "crop");
		if (location.isBlank() || crop.isBlank() || location.length() > 200
				|| crop.length() > 150 || text(data, "notes").length() > 2000) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Field location and crop are required.");
		}
		SoilTestRequest request = new SoilTestRequest();
		request.setId(UUID.randomUUID().toString());
		request.setUserId(userId);
		request.setFarmerName(user.getUnmae());
		request.setLocation(location);
		request.setCrop(crop);
		request.setNotes(text(data, "notes"));
		return soilRepo.save(request);
	}

	@GetMapping("/soil-tests/user/{userId}")
	public List<SoilTestRequest> userSoilTests(@PathVariable String userId) {
		if (!userRepo.existsById(userId)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User account not found.");
		}
		return soilRepo.findByUserIdOrderByCreatedAtDesc(userId);
	}

	@GetMapping("/agency/soil-tests")
	public List<SoilTestRequest> agencySoilTests(HttpSession session) {
		requireAgency(session);
		return soilRepo.findAllByOrderByCreatedAtDesc();
	}

	@PatchMapping("/agency/soil-tests/{id}/results")
	public SoilTestRequest saveSoilResults(
			@PathVariable String id, @RequestBody Map<String, Object> data, HttpSession session) {
		requireAgency(session);
		SoilTestRequest request = soilRepo.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Soil test request not found."));
		String recommendation = value(data, "recommendation");
		String nitrogen = value(data, "nitrogen");
		String phosphorus = value(data, "phosphorus");
		String potassium = value(data, "potassium");
		Double ph;
		try {
			ph = Double.valueOf(value(data, "ph"));
		} catch (NumberFormatException exception) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid soil pH result.");
		}
		if (!Double.isFinite(ph) || ph < 0 || ph > 14 || nitrogen.isBlank() || phosphorus.isBlank()
				|| potassium.isBlank() || recommendation.isBlank() || recommendation.length() > 2000
				|| nitrogen.length() > 50 || phosphorus.length() > 50 || potassium.length() > 50) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Complete all soil results and recommendations.");
		}
		request.setPh(ph);
		request.setNitrogen(nitrogen);
		request.setPhosphorus(phosphorus);
		request.setPotassium(potassium);
		request.setRecommendation(recommendation);
		request.setAgencyName(String.valueOf(session.getAttribute("agencyName")));
		request.setStatus("COMPLETED");
		request.setCompletedAt(LocalDateTime.now());
		return soilRepo.save(request);
	}

	@GetMapping("/fertilizers")
	public List<FertilizerGuidance> fertilizers() {
		return fertilizerRepo.findAll();
	}

	@PostMapping("/fertilizers")
	public FertilizerGuidance addFertilizer(@RequestBody FertilizerGuidance item, HttpSession session) {
		requireAgency(session);
		validateFertilizer(item);
		item.setId(UUID.randomUUID().toString());
		item.setAgencyName(String.valueOf(session.getAttribute("agencyName")));
		return fertilizerRepo.save(item);
	}

	@PutMapping("/fertilizers/{id}")
	public FertilizerGuidance editFertilizer(
			@PathVariable String id, @RequestBody FertilizerGuidance item, HttpSession session) {
		requireAgency(session);
		if (!fertilizerRepo.existsById(id)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Fertilizer guidance not found.");
		}
		validateFertilizer(item);
		item.setId(id);
		item.setAgencyName(String.valueOf(session.getAttribute("agencyName")));
		return fertilizerRepo.save(item);
	}

	@DeleteMapping("/fertilizers/{id}")
	public void deleteFertilizer(@PathVariable String id, HttpSession session) {
		requireAgency(session);
		if (!fertilizerRepo.existsById(id)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Fertilizer guidance not found.");
		}
		fertilizerRepo.deleteById(id);
	}

	private Map<String, Object> trainingResponse(TraineeApplication application) {
		Map<String, Object> item = new LinkedHashMap<>();
		item.put("id", application.getApplicationId());
		item.put("program", application.getCourseName());
		item.put("location", application.getLocation());
		item.put("message", application.getMessage());
		item.put("farmerName", application.getFarmerName());
		item.put("phone", application.getPhone());
		item.put("batchDate", application.getBatchDate());
		item.put("farmSize", application.getFarmSize());
		item.put("status", application.getStatus());
		item.put("paymentStatus", application.getPaymentStatus());
		item.put("paymentMethod", application.getPaymentMethod());
		item.put("paymentReference", application.getPaymentReference());
		item.put("feeAmount", application.getFeeAmount());
		item.put("createdAt", application.getCreatedAt());
		item.put("userId", application.getUser().getUid());
		item.put("userName", application.getUser().getUnmae());
		item.put("userEmail", application.getUser().getUemail());
		return item;
	}

	private void validateFertilizer(FertilizerGuidance item) {
		if (item.getCrop() == null || item.getCrop().isBlank()
				|| item.getProduct() == null || item.getProduct().isBlank()
				|| item.getType() == null || item.getType().isBlank()
				|| item.getDosage() == null || item.getDosage().isBlank()
				|| item.getUsage() == null || item.getUsage().isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Crop, product, fertilizer type, dosage, and usage instructions are required.");
		}
		if (item.getCrop().length() > 150 || item.getProduct().length() > 200
				|| item.getType().length() > 150 || item.getDosage().length() > 255
				|| item.getUsage().length() > 2000
				|| (item.getNpkRatio() != null && item.getNpkRatio().length() > 100)
				|| (item.getApplicationStage() != null && item.getApplicationStage().length() > 200)
				|| (item.getSeason() != null && item.getSeason().length() > 100)
				|| (item.getPrecautions() != null && item.getPrecautions().length() > 1000)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fertilizer guidance fields exceed their length limits.");
		}
		if (item.getImage() != null && !item.getImage().isBlank()) {
			String image = item.getImage().trim();
			if (image.length() > 2048) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fertilizer image URL is too long.");
			}
			try {
				URI uri = new URI(image);
				String scheme = uri.getScheme();
				if (!uri.isAbsolute() || scheme == null
						|| !("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme))
						|| uri.getHost() == null || uri.getRawUserInfo() != null) {
					throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fertilizer image must be a valid HTTP or HTTPS URL.");
				}
			} catch (URISyntaxException exception) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fertilizer image URL is invalid.");
			}
			item.setImage(image);
		} else {
			item.setImage(null);
		}
		item.setCrop(item.getCrop().trim());
		item.setProduct(item.getProduct().trim());
		item.setType(item.getType().trim());
		item.setDosage(item.getDosage().trim());
		item.setUsage(item.getUsage().trim());
		item.setNpkRatio(item.getNpkRatio() == null ? "" : item.getNpkRatio().trim());
		item.setApplicationStage(item.getApplicationStage() == null ? "" : item.getApplicationStage().trim());
		item.setSeason(item.getSeason() == null ? "" : item.getSeason().trim());
		item.setPrecautions(item.getPrecautions() == null ? "" : item.getPrecautions().trim());
		item.setCropMr(trimOptional(item.getCropMr()));
		item.setProductMr(trimOptional(item.getProductMr()));
		item.setTypeMr(trimOptional(item.getTypeMr()));
		item.setDosageMr(trimOptional(item.getDosageMr()));
		item.setUsageMr(trimOptional(item.getUsageMr()));
		item.setNpkRatioMr(trimOptional(item.getNpkRatioMr()));
		item.setApplicationStageMr(trimOptional(item.getApplicationStageMr()));
		item.setSeasonMr(trimOptional(item.getSeasonMr()));
		item.setPrecautionsMr(trimOptional(item.getPrecautionsMr()));
	}

	private String trimOptional(String value) {
		return value == null ? "" : value.trim();
	}

	private void requireAgency(HttpSession session) {
		if (!"AGENCY".equals(session.getAttribute("adminRole"))) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sign in with an approved agency account.");
		}
		String agencyId = String.valueOf(session.getAttribute("agencyId"));
		AppliedAgroAgency agency = agencyRepo.findById(agencyId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Agency account is no longer available."));
		if (!"APPROVED".equalsIgnoreCase(agency.getAaStatus())) {
			session.invalidate();
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Agency access is no longer approved.");
		}
	}

	private String text(Map<String, String> data, String key) {
		String value = data.get(key);
		return value == null ? "" : value.trim();
	}

	private String value(Map<String, Object> data, String key) {
		Object raw = data.get(key);
		return raw == null ? "" : raw.toString().trim();
	}

	private boolean validPhone(String phone) {
		long digits = phone.chars().filter(Character::isDigit).count();
		return phone.matches("^[+0-9() .-]{7,30}$") && digits >= 7 && digits <= 15;
	}
}
