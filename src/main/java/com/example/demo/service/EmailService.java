package com.example.demo.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Async;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Autowired
    private JavaMailSender mailSender;

    @Async("emailTaskExecutor")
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
        sendNotification(message, "registration");
    }

    @Async("emailTaskExecutor")
    public void sendLoginNotification(String toEmail, String name) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("New sign-in to your Homesteader account");
        message.setText("Hello " + name + ",\n\n"
                + "Your Homesteader account was just signed in to.\n"
                + "If this was not you, please change your password.\n\n"
                + "Regards,\nHomesteader Team");
        sendNotification(message, "sign-in notification");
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

    private void sendNotification(SimpleMailMessage message, String emailType) {
        try {
            mailSender.send(message);
        } catch (MailException exception) {
            logger.error("Could not send asynchronous {} email.", emailType, exception);
        }
    }
}
