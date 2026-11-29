package com.example.demo.Repos;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.demo.entitys.TraineeApplication;

public interface TraineeApplicationRepo extends JpaRepository<TraineeApplication, String> {
	List<TraineeApplication> findAllByOrderByCreatedAtDesc();
	List<TraineeApplication> findByUser_Uid(String userId);
}
