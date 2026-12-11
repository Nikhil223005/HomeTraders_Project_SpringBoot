package com.example.demo.Controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

import com.example.demo.ServiseLayer.SubAdminService;
import com.example.demo.ServiseLayer.SuperAdminLayer;
import com.example.demo.ServiseLayer.UserInterface;
import com.example.demo.entitys.Users;
import com.example.demo.service.EmailService;

class PasswordChangeTest {

	@Test
	void successfulUserLoginSendsAnEmailNotification() {
		UserInterface users = mock(UserInterface.class);
		EmailService emailService = mock(EmailService.class);
		Users user = new Users();
		user.setUid("user-1");
		user.setUnmae("Farmer");
		user.setUemail("farmer@example.com");
		when(users.authenticateUser("farmer@example.com", "password-123")).thenReturn(Optional.of(user));
		when(users.findUserById("user-1")).thenReturn(Optional.of(user));
		UserController controller = new UserController();
		ReflectionTestUtils.setField(controller, "ui", users);
		ReflectionTestUtils.setField(controller, "emailService", emailService);
		HttpServletRequest request = mock(HttpServletRequest.class);
		HttpSession session = mock(HttpSession.class);
		when(request.getSession(true)).thenReturn(session);
		when(request.changeSessionId()).thenReturn("session-1");
		when(session.getAttribute("loggedInUserId")).thenReturn("user-1");

		Map<String, Object> response = controller.login(Map.of(
				"email", "farmer@example.com", "password", "password-123"), request);

		assertEquals("success", response.get("status"));
		Map<?, ?> profile = (Map<?, ?>) response.get("user");
		assertEquals("user-1", profile.get("id"));
		verify(session).setAttribute("loggedInUserId", "user-1");
		verify(emailService).sendLoginNotification("farmer@example.com", "Farmer");
		assertEquals("user-1", ((Map<?, ?>) controller.getUserSession(session).get("user")).get("id"));
	}

	@Test
	void userPasswordChangeRequiresTheCurrentPassword() {
		UserInterface users = mock(UserInterface.class);
		when(users.changePassword("user-1", "old-pass", "new-pass-123")).thenReturn(false);
		UserController controller = new UserController();
		ReflectionTestUtils.setField(controller, "ui", users);

		ResponseStatusException error = assertThrows(ResponseStatusException.class,
				() -> controller.changePassword("user-1", Map.of(
						"currentPassword", "old-pass",
						"newPassword", "new-pass-123",
						"confirmPassword", "new-pass-123")));

		assertEquals(HttpStatus.UNAUTHORIZED, error.getStatusCode());
		verify(users).changePassword("user-1", "old-pass", "new-pass-123");
	}

	@Test
	void staffPasswordChangeUsesTheSignedInAccountAndRole() {
		SuperAdminLayer admins = mock(SuperAdminLayer.class);
		SubAdminService subAdmins = mock(SubAdminService.class);
		when(admins.changePassword("admin-1", "old-pass", "new-pass-123")).thenReturn(true);
		superADminController controller = new superADminController();
		ReflectionTestUtils.setField(controller, "as", admins);
		ReflectionTestUtils.setField(controller, "subAdminService", subAdmins);
		MockHttpSession session = new MockHttpSession();
		session.setAttribute("adminId", "admin-1");
		session.setAttribute("adminRole", "ADMIN");

		controller.changePassword(Map.of(
				"currentPassword", "old-pass",
				"newPassword", "new-pass-123",
				"confirmPassword", "new-pass-123"), session);

		verify(admins).changePassword("admin-1", "old-pass", "new-pass-123");
		verifyNoInteractions(subAdmins);
	}
}
