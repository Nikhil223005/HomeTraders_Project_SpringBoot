package com.example.demo.DAOLayer;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.demo.Repos.superadminrepo;
import com.example.demo.ServiseLayer.SuperAdminLayer;
import com.example.demo.entitys.SuperAdmin;

@Service
public class Superadmindao implements SuperAdminLayer {

	private static final java.util.regex.Pattern BCRYPT_HASH =
			java.util.regex.Pattern.compile("^\\$2[aby]\\$\\d{2}\\$[./A-Za-z0-9]{53}$");
	private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
	
	@Autowired
	superadminrepo ss;
	
	@Override
	public void saveAdmin(SuperAdmin admin) {
		admin.setSaPass(passwordEncoder.encode(admin.getSaPass()));
		ss.save(admin);
	}

	@Override
	public Optional<SuperAdmin> getAdmin(String email, String password) {
		return ss.findBySaEmailIgnoreCase(email).filter(admin -> {
			String stored = admin.getSaPass();
			boolean matches = stored != null && (BCRYPT_HASH.matcher(stored).matches()
					? passwordEncoder.matches(password, stored)
					: stored.equals(password));
			if (matches && !BCRYPT_HASH.matcher(stored).matches()) {
				admin.setSaPass(passwordEncoder.encode(password));
				ss.save(admin);
			}
			return matches;
		});
	}

	@Override
	public boolean adminEmailExists(String email) {
		return ss.existsBySaEmailIgnoreCase(email);
	}

	@Override
	public boolean changePassword(String id, String currentPassword, String newPassword) {
		return ss.findById(id).filter(admin -> {
			String stored = admin.getSaPass();
			boolean matches = stored != null && (BCRYPT_HASH.matcher(stored).matches()
					? passwordEncoder.matches(currentPassword, stored)
					: stored.equals(currentPassword));
			if (matches) {
				admin.setSaPass(passwordEncoder.encode(newPassword));
				ss.save(admin);
			}
			return matches;
		}).isPresent();
	}

}
