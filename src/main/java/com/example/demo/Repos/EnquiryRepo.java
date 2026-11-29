package com.example.demo.Repos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entitys.Enquiry;

public interface EnquiryRepo extends JpaRepository<Enquiry, String> {
	List<Enquiry> findAllByOrderByCreatedAtDesc();

	List<Enquiry> findByUser_UidOrderByCreatedAtDesc(String userId);
}
