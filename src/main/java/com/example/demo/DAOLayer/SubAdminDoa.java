package com.example.demo.DAOLayer;


import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.demo.Repos.SubAdminRepo;
import com.example.demo.ServiseLayer.SubAdminService;
import com.example.demo.entitys.SubAdmin;

@Service
public class SubAdminDoa implements SubAdminService {
	private static final java.util.regex.Pattern BCRYPT_HASH =
			java.util.regex.Pattern.compile("^\\$2[aby]\\$\\d{2}\\$[./A-Za-z0-9]{53}$");
	private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
	@Autowired
	SubAdminRepo sr;
	
	@Override
	public void savesub(SubAdmin user) {
		user.setSpass(passwordEncoder.encode(user.getSpass()));
		user.setScpass(null);
		sr.save(user);
	}

	@Override
	public List<SubAdmin> getdata() {
		List<SubAdmin> l1 = sr.findAll();
	
		return l1;
	}

	@Override
	public Optional<SubAdmin> authenticateSubAdmin(String email, String password) {
		return sr.findBySemailIgnoreCase(email).filter(admin -> {
			String stored = admin.getSpass();
			boolean matches = stored != null && (BCRYPT_HASH.matcher(stored).matches()
					? passwordEncoder.matches(password, stored)
					: stored.equals(password));
			if (matches && !BCRYPT_HASH.matcher(stored).matches()) {
				admin.setSpass(passwordEncoder.encode(password));
				sr.save(admin);
			}
			return matches;
		});
	}

	@Override
	public Optional<SubAdmin> updateSubAdmin(String sid, SubAdmin updates) {
		return sr.findById(sid).map(subAdmin -> {
			subAdmin.setSname(updates.getSname());
			subAdmin.setSemail(updates.getSemail());
			subAdmin.setSmobile(updates.getSmobile());
			return sr.save(subAdmin);
		});
	}

	@Override
	public boolean deleteSubAdmin(String sid) {
		return sr.findById(sid).map(subAdmin -> {
			sr.delete(subAdmin);
			return true;
		}).orElse(false);
	}

	@Override
	public boolean changePassword(String id, String currentPassword, String newPassword) {
		return sr.findById(id).filter(admin -> {
			String stored = admin.getSpass();
			boolean matches = stored != null && (BCRYPT_HASH.matcher(stored).matches()
					? passwordEncoder.matches(currentPassword, stored)
					: stored.equals(currentPassword));
			if (matches) {
				admin.setSpass(passwordEncoder.encode(newPassword));
				admin.setScpass(null);
				sr.save(admin);
			}
			return matches;
		}).isPresent();
	}

}
