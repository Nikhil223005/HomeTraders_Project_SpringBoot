package com.example.demo.Controller;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.Repos.CropInformationRepo;
import com.example.demo.entitys.CropInformation;

import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/crops")
@CrossOrigin(
	    origins = {
	            "http://localhost:3000",
	            "http://localhost:5173",
	            "https://hometraders-project-springboot.netlify.app",
	            "https://6b0bfabbd8fb250eb680efe2--hometraders-project-springboot.netlify.app",
	            "https://6b0bfc3399f9ac84a421da64--hometraders-project-springboot.netlify.app"
	        },
	        originPatterns = "https://*--hometraders-project-springboot.netlify.app",
	        allowCredentials = "true"
	    )
public class CropController {
	private static final int MAX_IMAGE_BYTES = 1024 * 1024;
	private static final int MAX_IMAGE_DATA_LENGTH = 4 * ((MAX_IMAGE_BYTES + 2) / 3) + 32;
	private static final int MAX_IMAGE_URL_LENGTH = 2048;
	private static final Pattern IMAGE_DATA = Pattern.compile("^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/]*={0,2})$");

	@Autowired
	private CropInformationRepo cropRepo;

	@GetMapping
	public List<CropInformation> getCrops() {
		return cropRepo.findAllByOrderByNameAsc();
	}

	@PostMapping
	public CropInformation createCrop(@RequestBody CropInformation crop, HttpSession session) {
		requireStaffSession(session);
		validateCrop(crop);
		crop.setId(UUID.randomUUID().toString());
		return cropRepo.save(crop);
	}

	@PutMapping("/{id}")
	public CropInformation updateCrop(
			@PathVariable String id, @RequestBody CropInformation crop, HttpSession session) {
		requireStaffSession(session);
		cropRepo.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Crop not found."));
		validateCrop(crop);
		crop.setId(id);
		return cropRepo.save(crop);
	}

	@DeleteMapping("/{id}")
	public void deleteCrop(@PathVariable String id, HttpSession session) {
		requireStaffSession(session);
		if (!cropRepo.existsById(id)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Crop not found.");
		}
		cropRepo.deleteById(id);
	}

	private void validateCrop(CropInformation crop) {
		if (crop.getName() == null || crop.getName().isBlank()
				|| crop.getCategory() == null || crop.getCategory().isBlank()
				|| crop.getSeason() == null || crop.getSeason().isBlank()
				|| crop.getWater() == null || crop.getWater().isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Crop name, category, season, and water requirement are required.");
		}
		if (crop.getName().length() > 150 || crop.getCategory().length() > 80
				|| crop.getSeason().length() > 80 || crop.getWater().length() > 80
				|| (crop.getArea() != null && crop.getArea().length() > 255)
				|| (crop.getDescription() != null && crop.getDescription().length() > 2000)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "One or more crop fields exceed the allowed length.");
		}
		if (crop.getImage() != null && !crop.getImage().isBlank()) {
			String image = crop.getImage().trim();
			if (image.startsWith("data:")) {
				if (image.length() > MAX_IMAGE_DATA_LENGTH) {
					throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Crop images must be 1 MB or smaller.");
				}
				Matcher matcher = IMAGE_DATA.matcher(image);
				if (!matcher.matches()) {
					throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Crop image must be a JPG, PNG, or WebP data URL.");
				}
				try {
					byte[] imageBytes = Base64.getDecoder().decode(matcher.group(2));
					if (imageBytes.length == 0 || imageBytes.length > MAX_IMAGE_BYTES) {
						throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Crop images must be 1 MB or smaller.");
					}
				} catch (IllegalArgumentException exception) {
					throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Crop image data is invalid.");
				}
				crop.setImage(image);
			} else {
				validateImageUrl(image);
				crop.setImage(image);
			}
		} else {
			crop.setImage(null);
		}
		crop.setName(crop.getName().trim());
		crop.setCategory(crop.getCategory().trim());
		crop.setSeason(crop.getSeason().trim());
		crop.setWater(crop.getWater().trim());
		crop.setArea(crop.getArea() == null ? "" : crop.getArea().trim());
		crop.setDescription(crop.getDescription() == null ? "" : crop.getDescription().trim());
	}

	private void validateImageUrl(String image) {
		if (image.length() > MAX_IMAGE_URL_LENGTH) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Crop image URLs must be 2048 characters or fewer.");
		}
		try {
			URI uri = new URI(image);
			String scheme = uri.getScheme();
			if (!uri.isAbsolute() || scheme == null
					|| !("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme))
					|| uri.getHost() == null || uri.getRawUserInfo() != null) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Crop image URL must be a valid HTTP or HTTPS URL.");
			}
		} catch (URISyntaxException exception) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Crop image URL is invalid.");
		}
	}

	private void requireStaffSession(HttpSession session) {
		Object role = session.getAttribute("adminRole");
		if (!List.of("ADMIN", "SUPER_ADMIN", "SUB_ADMIN").contains(String.valueOf(role).toUpperCase(Locale.ROOT))) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sign in as an admin or sub admin to manage crops.");
		}
	}
}
