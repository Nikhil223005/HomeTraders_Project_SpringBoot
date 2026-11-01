package com.example.demo.DAOLayer;

import java.util.List;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.Repos.AgroAgencyRepo;
import com.example.demo.Repos.AppliedAgencyRepo;
import com.example.demo.ServiseLayer.AppliedAgency;
import com.example.demo.entitys.AgroAgency;
import com.example.demo.entitys.AppliedAgroAgency;

@Repository
public class AappliedAgency implements AppliedAgency{

	@Autowired
	AppliedAgencyRepo agr;

	@Autowired
	AgroAgencyRepo agencyRepo;

	@Override
	public void saveagency(AppliedAgroAgency ag) {
		ag.setAaStatus("PENDING");
		agr.save(ag);
	}



	@Override
	public List<AppliedAgroAgency> getallagency() {
		List l1 =agr.findAll();
		
		return l1;
	}

	@Override
	@Transactional
	public AppliedAgroAgency reviewAgencyApplication(String applicationId, String status, String rejectionNote) {
		AppliedAgroAgency application = agr.findById(applicationId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Agency application not found"));
		String decision = status == null ? "" : status.trim().toUpperCase(Locale.ROOT);

		if ("APPROVED".equals(decision)) {
			AgroAgency agency = agencyRepo.findById(application.getAaid()).orElseGet(AgroAgency::new);
			agency.setAid(application.getAaid());
			agency.setAname(application.getAaname());
			agency.setAcontact(application.getAacontact());
			agency.setAemail(application.getAaemail());
			agency.setAmobile(application.getAamobile());
			agency.setAplace(application.getAaplace());
			agency.setAnotes(application.getAanote());
			agency.setAstauts("ACTIVE");
			agencyRepo.save(agency);

			application.setAaStatus("APPROVED");
			application.setAaRejectionNote(null);
		} else if ("REJECTED".equals(decision)) {
			if (application.getAaStatus() != null
					&& "APPROVED".equalsIgnoreCase(application.getAaStatus())) {
				throw new ResponseStatusException(
						HttpStatus.CONFLICT, "An approved agency cannot be rejected");
			}
			if (rejectionNote == null || rejectionNote.isBlank()) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A rejection note is required");
			}
			application.setAaStatus("REJECTED");
			application.setAaRejectionNote(rejectionNote.trim());
		} else {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be APPROVED or REJECTED");
		}

		return agr.save(application);
	}

	@Override
	@Transactional
	public AppliedAgroAgency deleteApprovedAgency(String applicationId) {
		AppliedAgroAgency application = agr.findById(applicationId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Agency application not found"));
		if (!"APPROVED".equalsIgnoreCase(application.getAaStatus())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Only an approved agency can be deleted");
		}

		agencyRepo.findById(applicationId).ifPresent(agencyRepo::delete);
		application.setAaStatus("REMOVED");
		return agr.save(application);
	}

}
