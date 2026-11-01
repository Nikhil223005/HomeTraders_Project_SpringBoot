package com.example.demo.entitys;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name="Users_data")
public class Users {
	
	@Id
	private String uid;
	private String uname;
	private String uemail;
	private String ucontact;
	private String upass;
	private String ucpass;
	
	
	

}
