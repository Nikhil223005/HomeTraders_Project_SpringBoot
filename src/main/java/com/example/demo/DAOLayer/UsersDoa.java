package com.example.demo.DAOLayer;

import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.demo.Repos.UserRepo;
import com.example.demo.ServiseLayer.UserInterface;
import com.example.demo.entitys.Users;

@Service
public class UsersDoa implements UserInterface {

	private static final Pattern BCRYPT_HASH =
			Pattern.compile("^\\$2[aby]\\$\\d{2}\\$[./A-Za-z0-9]{53}$");

	private final UserRepo userRepo;
	private final PasswordEncoder passwordEncoder;

	public UsersDoa(UserRepo userRepo) {
		this.userRepo = userRepo;
		this.passwordEncoder = new BCryptPasswordEncoder();
	}

	@Override
	public void saveUser(Users user) {
		user.setUpass(passwordEncoder.encode(user.getUpass()));
		user.setUcpass(null);
		userRepo.save(user);
	}

	@Override
	public List<Users> USerList() {
		return userRepo.findAll();
	}

	@Override
	public Optional<Users> findUserByEmail(String email) {
		return userRepo.findByUemailIgnoreCase(email);
	}

	@Override
	public Optional<Users> authenticateUser(String email, String password) {
		Optional<Users> userResult = userRepo.findByUemailIgnoreCase(email);
		if (userResult.isEmpty()) {
			return Optional.empty();
		}

		Users user = userResult.get();
		String storedPassword = user.getUpass();
		if (storedPassword == null || password == null) {
			return Optional.empty();
		}

		if (BCRYPT_HASH.matcher(storedPassword).matches()) {
			return passwordEncoder.matches(password, storedPassword)
					? Optional.of(user)
					: Optional.empty();
		}

		if (storedPassword.equals(password)) {
			user.setUpass(passwordEncoder.encode(password));
			userRepo.save(user);
			return Optional.of(user);
		}

		return Optional.empty();
	}

	@Override
	public Optional<Users> findUserById(String id) {
		return userRepo.findById(id);
	}

	@Override
	public void updateUser(Users user) {
		userRepo.save(user);
	}

	@Override
	public boolean changePassword(String id, String currentPassword, String newPassword) {
		Optional<Users> userResult = userRepo.findById(id);
		if (userResult.isEmpty() || !passwordMatches(userResult.get().getUpass(), currentPassword)) {
			return false;
		}
		updatePassword(id, newPassword);
		return true;
	}

	@Override
	public void updatePassword(String id, String newPassword) {
		Users user = userRepo.findById(id).orElseThrow();
		user.setUpass(passwordEncoder.encode(newPassword));
		user.setUcpass(null);
		userRepo.save(user);
	}

	private boolean passwordMatches(String storedPassword, String password) {
		if (storedPassword == null || password == null) {
			return false;
		}
		return BCRYPT_HASH.matcher(storedPassword).matches()
				? passwordEncoder.matches(password, storedPassword)
				: storedPassword.equals(password);
	}
}
