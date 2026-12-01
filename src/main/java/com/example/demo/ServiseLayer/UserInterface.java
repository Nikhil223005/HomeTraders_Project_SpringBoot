package com.example.demo.ServiseLayer;

import java.util.List;
import java.util.Optional;

import com.example.demo.entitys.Users;

public interface UserInterface {
	
	public void saveUser(Users user);
	
	public List<Users> USerList();

	public Optional<Users> findUserByEmail(String email);

	public Optional<Users> authenticateUser(String email, String password);

	public Optional<Users> findUserById(String id);

	public void updateUser(Users user);

	public boolean changePassword(String id, String currentPassword, String newPassword);

	public void updatePassword(String id, String newPassword);
}
