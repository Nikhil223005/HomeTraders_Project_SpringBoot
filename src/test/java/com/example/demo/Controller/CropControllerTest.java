package com.example.demo.Controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.Repos.CropInformationRepo;
import com.example.demo.entitys.CropInformation;

class CropControllerTest {
	private CropController controller;
	private CropInformationRepo cropRepo;
	private MockHttpSession session;

	@BeforeEach
	void setUp() {
		controller = new CropController();
		cropRepo = mock(CropInformationRepo.class);
		ReflectionTestUtils.setField(controller, "cropRepo", cropRepo);
		session = new MockHttpSession();
		session.setAttribute("adminRole", "ADMIN");
		when(cropRepo.save(any(CropInformation.class)))
				.thenAnswer(invocation -> invocation.getArgument(0));
	}

	@Test
	void acceptsHttpsCropImageUrl() {
		CropInformation saved = controller.createCrop(cropWithImage("https://example.org/crop.jpg"), session);

		assertEquals("https://example.org/crop.jpg", saved.getImage());
	}

	@Test
	void rejectsNonHttpCropImageUrl() {
		assertThrows(ResponseStatusException.class,
				() -> controller.createCrop(cropWithImage("javascript:alert(1)"), session));
	}

	private CropInformation cropWithImage(String image) {
		CropInformation crop = new CropInformation();
		crop.setName("Wheat");
		crop.setCategory("Cereals");
		crop.setSeason("Rabi");
		crop.setWater("Moderate");
		crop.setImage(image);
		return crop;
	}
}
