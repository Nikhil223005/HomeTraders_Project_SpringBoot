package com.example.demo.entitys;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Column;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name="Application_Agency")
public class AppliedAgroAgency {
	
	@Id
	private String aaid;
	private String aaname;
	private String aacontact;
	private String aaemail;
	private String aamobile;
	private String aaplace;
	private String aanote;
	private String registrationNumber;
	@Column(length = 1000)
	private String expertise;
	@Column(length = 2000)
	private String documentLink;
	private String aaStatus = "PENDING";

	@Column(length = 1000)
	private String aaRejectionNote;

	@JsonIgnore
	@Column(length = 100)
	private String passwordHash;

	public String getPasswordHash() {
		return passwordHash;
	}

	public void setPasswordHash(String passwordHash) {
		this.passwordHash = passwordHash;
	}

	public String getAaStatus() {
		return aaStatus;
	}

	public void setAaStatus(String aaStatus) {
		this.aaStatus = aaStatus;
	}

	public String getAaRejectionNote() {
		return aaRejectionNote;
	}

	public void setAaRejectionNote(String aaRejectionNote) {
		this.aaRejectionNote = aaRejectionNote;
	}

	public String getAaid() {
		return aaid;
	}
	public void setAaid(String aaid) {
		this.aaid = aaid;
	}
	public String getAaname() {
		return aaname;
	}
	public void setAaname(String aaname) {
		this.aaname = aaname;
	}
	public String getAacontact() {
		return aacontact;
	}
	public void setAacontact(String aacontact) {
		this.aacontact = aacontact;
	}
	public String getAaemail() {
		return aaemail;
	}
	public void setAaemail(String aaemail) {
		this.aaemail = aaemail;
	}
	public String getAamobile() {
		return aamobile;
	}
	public void setAamobile(String aamobile) {
		this.aamobile = aamobile;
	}
	public String getAaplace() {
		return aaplace;
	}
	public void setAaplace(String aaplace) {
		this.aaplace = aaplace;
	}
	public String getAanote() {
		return aanote;
	}
	public void setAanote(String aanote) {
		this.aanote = aanote;
	}

	public String getRegistrationNumber() {
		return registrationNumber;
	}

	public void setRegistrationNumber(String registrationNumber) {
		this.registrationNumber = registrationNumber;
	}

	public String getExpertise() {
		return expertise;
	}

	public void setExpertise(String expertise) {
		this.expertise = expertise;
	}

	public String getDocumentLink() {
		return documentLink;
	}

	public void setDocumentLink(String documentLink) {
		this.documentLink = documentLink;
	}
	
	@Override
	public String toString() {
		return "AppliedAgroAgency [aaid=" + aaid + ", aaname=" + aaname + ", aacontact=" + aacontact + ", aaemail="
				+ aaemail + ", aamobile=" + aamobile + ", aaplace=" + aaplace + ", aanote=" + aanote + "]";
	}
	

}
