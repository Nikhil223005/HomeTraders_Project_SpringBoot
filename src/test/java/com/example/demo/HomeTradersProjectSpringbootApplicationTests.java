package com.example.demo;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.session.Session;
import org.springframework.session.SessionRepository;
import org.springframework.session.jdbc.JdbcIndexedSessionRepository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class HomeTradersProjectSpringbootApplicationTests {

	@Autowired
	private SessionRepository<? extends Session> sessionRepository;

	@Test
	void contextLoads() {
		assertThat(sessionRepository).isInstanceOf(JdbcIndexedSessionRepository.class);
	}

	@Test
	void sessionAttributesPersistInJdbcRepository() {
		assertSessionPersistence(sessionRepository);
	}

	private static <S extends Session> void assertSessionPersistence(SessionRepository<S> sessionRepository) {
		S session = sessionRepository.createSession();
		session.setAttribute("session-persistence-probe", "stored");
		try {
			sessionRepository.save(session);
			S loadedSession = sessionRepository.findById(session.getId());
			assertNotNull(loadedSession);
			assertEquals("stored", loadedSession.getAttribute("session-persistence-probe"));
		} finally {
			sessionRepository.deleteById(session.getId());
		}
	}

}
