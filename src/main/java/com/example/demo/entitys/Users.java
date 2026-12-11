package com.example.demo.entitys;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;

@Entity
public class Users {
	
	@Id
	private String uid;
	
	private String unmae;
	private String umobile;
	@Column(unique = true)
	private String uemail;
	private String upass;
	
	
	public String getUid() {
		return uid;
	}

	public void setUid(String uid) {
		this.uid = uid;
	}

	public String getUnmae() {
		return unmae;
	}

	public void setUnmae(String unmae) {
		this.unmae = unmae;
	}

	public String getUmobile() {
		return umobile;
	}

	public void setUmobile(String umobile) {
		this.umobile = umobile;
	}

	public String getUemail() {
		return uemail;
	}

	public void setUemail(String uemail) {
		this.uemail = uemail;
	}

	@JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
	public String getUpass() {
		return upass;
	}

	public void setUpass(String upass) {
		this.upass = upass;
	}

	@JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
	public String getUcpass() {
		return ucpass;
	}

	public void setUcpass(String ucpass) {
		this.ucpass = ucpass;
	}

	public List<Enquiry> getEnquiries() {
		return enquiries;
	}

	public void setEnquiries(List<Enquiry> enquiries) {
		this.enquiries = enquiries;
	}

	public List<Feedback> getFeedbacks() {
		return feedbacks;
	}

	public void setFeedbacks(List<Feedback> feedbacks) {
		this.feedbacks = feedbacks;
	}

	public List<TraineeApplication> getTraineeApplications() {
		return traineeApplications;
	}

	public void setTraineeApplications(List<TraineeApplication> traineeApplications) {
		this.traineeApplications = traineeApplications;
	}

	private String ucpass;
	private String preferredLanguage = "en";

	public String getPreferredLanguage() {
		return preferredLanguage;
	}

	public void setPreferredLanguage(String preferredLanguage) {
		this.preferredLanguage = preferredLanguage;
	}
	
	
	// 1. User -> Many Enquiries
	@OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
	@JsonIgnore
	private List<Enquiry> enquiries;

	// 2. User -> Many Feedbacks
	@OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
	@JsonIgnore
	private List<Feedback> feedbacks;

	// 3. User -> Many Trainee Applications
	@OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
	@JsonIgnore
	private List<TraineeApplication> traineeApplications;
	}




