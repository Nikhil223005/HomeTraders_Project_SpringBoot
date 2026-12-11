package com.example.demo.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.cors.CorsConfiguration;

class SecurityCorsConfigurationTest {

	@Test
	void allowsConfiguredFrontendAndNetlifyPreviewsButRejectsUnknownOrigins() {
		SecurityConfig securityConfig = new SecurityConfig();
		ReflectionTestUtils.setField(securityConfig, "frontendUrl", "https://farm.example.com/");
		MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/user/login");
		CorsConfiguration cors = securityConfig.corsConfigurationSource()
				.getCorsConfiguration(request);

		assertEquals("https://farm.example.com", cors.checkOrigin("https://farm.example.com"));
		assertEquals(
				"https://hometraders-project-springboot.netlify.app",
				cors.checkOrigin("https://hometraders-project-springboot.netlify.app"));
		assertEquals(
				"https://deploy-preview-42--hometraders-project-springboot.netlify.app",
				cors.checkOrigin("https://deploy-preview-42--hometraders-project-springboot.netlify.app"));
		assertEquals("http://localhost:5173", cors.checkOrigin("http://localhost:5173"));
		assertEquals("http://localhost:3000", cors.checkOrigin("http://localhost:3000"));
		assertEquals(Boolean.TRUE, cors.getAllowCredentials());
		assertNull(cors.checkOrigin("https://untrusted.example.com"));
	}
}
