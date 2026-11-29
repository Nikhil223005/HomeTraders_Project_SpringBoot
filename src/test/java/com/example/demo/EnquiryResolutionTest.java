package com.example.demo;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.Controller.superADminController;
import com.example.demo.Repos.EnquiryRepo;
import com.example.demo.entitys.Enquiry;

class EnquiryResolutionTest {
	private superADminController controller;
	private EnquiryRepo enquiryRepo;
	private MockHttpSession session;

	@BeforeEach
	void setUp() {
		controller = new superADminController();
		enquiryRepo = org.mockito.Mockito.mock(EnquiryRepo.class);
		ReflectionTestUtils.setField(controller, "enquiryRepo", enquiryRepo);
		session = new MockHttpSession();
		session.setAttribute("adminRole", "ADMIN");
	}

	@Test
	void resolvingAnEnquiryRequiresANote() {
		ResponseStatusException exception = assertThrows(ResponseStatusException.class,
				() -> controller.updateEnquiryStatus("enquiry-1", Map.of("status", "RESOLVED"), session));

		assertEquals(400, exception.getStatusCode().value());
	}

	@Test
	void resolutionNoteIsPersistedForTheFarmer() {
		Enquiry enquiry = new Enquiry();
		enquiry.setEnquiryId("enquiry-1");
		enquiry.setStatus("OPEN");
		when(enquiryRepo.findById("enquiry-1")).thenReturn(Optional.of(enquiry));
		when(enquiryRepo.save(any(Enquiry.class))).thenAnswer(invocation -> invocation.getArgument(0));

		Map<String, Object> response = controller.updateEnquiryStatus(
				"enquiry-1", Map.of("status", "RESOLVED", "reply", "Apply the test-recommended nutrients."), session);

		assertEquals("RESOLVED", response.get("status"));
		assertEquals("Apply the test-recommended nutrients.", response.get("reply"));
	}
}
