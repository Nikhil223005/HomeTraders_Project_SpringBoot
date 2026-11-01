package com.example.demo.Repos;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entitys.AgroAgency;

public interface AgroAgencyRepo extends JpaRepository<AgroAgency, String> {
}
