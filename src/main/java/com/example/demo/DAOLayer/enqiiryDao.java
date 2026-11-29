package com.example.demo.DAOLayer;

import org.springframework.beans.factory.annotation.Autowired;

import com.example.demo.Repos.EnquiryRepo;
import com.example.demo.ServiseLayer.EnqiuryServise;
import com.example.demo.entitys.Enquiry;

public class enqiiryDao implements EnqiuryServise {

	
	@Autowired
	EnquiryRepo er;
	
	@Override
	public void saveEnqiury(Enquiry enq) {
		er.save(enq);
		
	}

}
