package com.example.demo.Repos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entitys.PasswordResetToken;

public interface PasswordResetTokenRepo extends JpaRepository<PasswordResetToken, String> {
	List<PasswordResetToken> findByUserId(String userId);

	void deleteByUserId(String userId);

	void deleteByUserIdAndAccountType(String userId, String accountType);
}
