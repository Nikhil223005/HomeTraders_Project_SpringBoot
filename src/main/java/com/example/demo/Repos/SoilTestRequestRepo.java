package com.example.demo.Repos;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.demo.entitys.SoilTestRequest;

public interface SoilTestRequestRepo extends JpaRepository<SoilTestRequest, String> {
	List<SoilTestRequest> findByUserIdOrderByCreatedAtDesc(String userId);
	List<SoilTestRequest> findAllByOrderByCreatedAtDesc();
}
