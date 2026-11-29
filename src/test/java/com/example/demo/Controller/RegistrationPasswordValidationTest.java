package com.example.demo.Controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.ServiseLayer.SubAdminService;
import com.example.demo.ServiseLayer.SuperAdminLayer;
import com.example.demo.ServiseLayer.UserInterface;
import com.example.demo.entitys.SubAdmin;
import com.example.demo.entitys.SuperAdmin;
import com.example.demo.entitys.Users;

class RegistrationPasswordValidationTest {
	@Test
	void userRegistrationRequiresEightCharacters() {
		UserInterface users = mock(UserInterface.class);
		UserController controller = new UserController();
		ReflectionTestUtils.setField(controller, "ui", users);
		Users user = new Users();
		user.setUemail("farmer@example.com");
		user.setUpass("1234567");

		ResponseStatusException error = assertThrows(ResponseStatusException.class,
				() -> controller.saveUser(user));

		assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
		verifyNoInteractions(users);
	}

	@Test
	void userRegistrationAcceptsEightCharacters() {
		UserInterface users = mock(UserInterface.class);
		when(users.findUserByEmail("farmer@example.com")).thenReturn(Optional.empty());
		UserController controller = new UserController();
		ReflectionTestUtils.setField(controller, "ui", users);
		Users user = new Users();
		user.setUemail("farmer@example.com");
		user.setUpass("12345678");

		controller.saveUser(user);

		verify(users).saveUser(user);
	}

	@Test
	void subAdminRegistrationRequiresEightCharacters() {
		SubAdminService service = mock(SubAdminService.class);
		subAdminController controller = new subAdminController();
		ReflectionTestUtils.setField(controller, "sa", service);
		SubAdmin subAdmin = new SubAdmin();
		subAdmin.setSpass("1234567");

		ResponseStatusException error = assertThrows(ResponseStatusException.class,
				() -> controller.savesubadmin(subAdmin));

		assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
		verifyNoInteractions(service);
	}

	@Test
	void superAdminRegistrationRequiresEightCharacters() {
		SuperAdmin admin = new SuperAdmin();
		admin.setSaPass("1234567");
		superADminController controller = new superADminController();

		ResponseStatusException error = assertThrows(ResponseStatusException.class,
				() -> controller.saveAdmin(admin));

		assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
	}
}
