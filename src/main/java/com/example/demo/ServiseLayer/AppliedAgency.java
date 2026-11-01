package com.example.demo.ServiseLayer;

import java.util.List;

import com.example.demo.entitys.AppliedAgroAgency;

public interface AppliedAgency {

	public void saveagency(AppliedAgroAgency ag);
	
	public List<AppliedAgroAgency> getallagency();

	public AppliedAgroAgency reviewAgencyApplication(String applicationId, String status, String rejectionNote);

	public AppliedAgroAgency deleteApprovedAgency(String applicationId);
}
