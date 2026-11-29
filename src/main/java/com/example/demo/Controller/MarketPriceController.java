package com.example.demo.Controller;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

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

import com.example.demo.Repos.MarketPriceRepo;
import com.example.demo.entitys.MarketPrice;

import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/market-prices")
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
public class MarketPriceController {
	private static final BigDecimal MAX_PRICE = new BigDecimal("9999999999.99");

	@Autowired
	private MarketPriceRepo marketPriceRepo;

	@GetMapping
	public List<MarketPrice> getMarketPrices() {
		return marketPriceRepo.findAllByOrderByUpdatedAtDesc();
	}

	@PostMapping
	public MarketPrice createMarketPrice(@RequestBody MarketPrice marketPrice, HttpSession session) {
		requireStaffSession(session);
		validateMarketPrice(marketPrice);
		marketPrice.setId(UUID.randomUUID().toString());
		return marketPriceRepo.save(marketPrice);
	}

	@PutMapping("/{id}")
	public MarketPrice updateMarketPrice(
			@PathVariable String id, @RequestBody MarketPrice marketPrice, HttpSession session) {
		requireStaffSession(session);
		marketPriceRepo.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Market price not found."));
		validateMarketPrice(marketPrice);
		marketPrice.setId(id);
		return marketPriceRepo.save(marketPrice);
	}

	@DeleteMapping("/{id}")
	public void deleteMarketPrice(@PathVariable String id, HttpSession session) {
		requireStaffSession(session);
		if (!marketPriceRepo.existsById(id)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Market price not found.");
		}
		marketPriceRepo.deleteById(id);
	}

	private void validateMarketPrice(MarketPrice marketPrice) {
		if (marketPrice.getCrop() == null || marketPrice.getCrop().isBlank()
				|| marketPrice.getMarket() == null || marketPrice.getMarket().isBlank()
				|| marketPrice.getUnit() == null || marketPrice.getUnit().isBlank()
				|| marketPrice.getPrice() == null || marketPrice.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Crop, market, positive price, and unit are required.");
		}
		if (marketPrice.getCrop().length() > 150 || marketPrice.getMarket().length() > 150
				|| marketPrice.getUnit().length() > 40 || marketPrice.getPrice().compareTo(MAX_PRICE) > 0
				|| marketPrice.getPrice().stripTrailingZeros().scale() > 2) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Market price fields are outside the allowed limits.");
		}
		marketPrice.setCrop(marketPrice.getCrop().trim());
		marketPrice.setMarket(marketPrice.getMarket().trim());
		marketPrice.setUnit(marketPrice.getUnit().trim());
		marketPrice.setPrice(marketPrice.getPrice().setScale(2, java.math.RoundingMode.UNNECESSARY));
	}

	private void requireStaffSession(HttpSession session) {
		Object role = session.getAttribute("adminRole");
		if (!List.of("ADMIN", "SUPER_ADMIN", "SUB_ADMIN").contains(String.valueOf(role).toUpperCase(Locale.ROOT))) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sign in as an admin or sub admin to manage market prices.");
		}
	}
}
