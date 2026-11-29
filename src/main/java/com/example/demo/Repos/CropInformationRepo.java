package com.example.demo.Repos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entitys.CropInformation;

public interface CropInformationRepo extends JpaRepository<CropInformation, String> {
	List<CropInformation> findAllByOrderByNameAsc();
}
