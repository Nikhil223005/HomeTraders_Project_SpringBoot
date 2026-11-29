package com.example.demo.Repos;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

import com.example.demo.entitys.AppliedAgroAgency;

public interface AppliedAgencyRepo extends JpaRepository<AppliedAgroAgency, String>{
	Optional<AppliedAgroAgency> findByAaemailIgnoreCase(String aaemail);

}
