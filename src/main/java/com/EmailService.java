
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
}
