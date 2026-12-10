package com.example.demo.service;

import org.springframework.beans.factory.annotation.Autowired;


import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendRegistrationEmail(String toEmail, String name) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(toEmail);
        message.setSubject("Welcome to Homesteader!");
        message.setText(
            "Hello " + name + ",\n\n" +
            "Welcome to Homesteader!\n\n" +
            "Your registration was successful.\n" +
            "Thank you for joining us.\n\n" +
            "Regards,\nHomesteader Team"
        );

        mailSender.send(message);
    }

    public void sendLoginNotification(String toEmail, String name) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("New sign-in to your Homesteader account");
        message.setText("Hello " + name + ",\n\n"
                + "Your Homesteader account was just signed in to.\n"
                + "If this was not you, please change your password.\n\n"
                + "Regards,\nHomesteader Team");
        mailSender.send(message);
    }

    public void sendPasswordResetEmail(String toEmail, String name, String resetLink) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("Reset your Homesteader password");
        message.setText("Hello " + name + ",\n\n"
                + "Use the link below to set a new password. It expires in 30 minutes.\n\n"
                + resetLink + "\n\n"
                + "If you did not request this, you can ignore this email.\n\n"
                + "Regards,\nHomesteader Team");
        mailSender.send(message);
    }
}
