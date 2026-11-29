package com.example.demo.Repos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entitys.MarketPrice;

public interface MarketPriceRepo extends JpaRepository<MarketPrice, String> {
	List<MarketPrice> findAllByOrderByUpdatedAtDesc();
}
