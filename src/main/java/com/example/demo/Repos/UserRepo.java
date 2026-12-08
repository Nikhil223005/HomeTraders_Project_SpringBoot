package com.example.demo.Repos;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.entitys.Users;


@Repository
public interface UserRepo extends JpaRepository<Users, String> {
	Optional<Users> findByUemailIgnoreCase(String uemail);

	Optional<Users> findByUemail(String uemail);

}
