
package com.example.demo.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import tools.jackson.databind.ObjectMapper;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class EmailService {

    private static final Logger logger =
            LoggerFactory.getLogger(EmailService.class);

    private final ObjectMapper objectMapper;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(15))
            .build();

    @Value("${mailjet.api-key}")
    private String apiKey;

    @Value("${mailjet.api-secret}")
    private String apiSecret;

    @Value("${mailjet.from-email}")
    private String fromEmail;

    @Value("${mailjet.from-name}")
    private String fromName;

    public EmailService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Async("emailTaskExecutor")
    public void sendRegistrationEmail(String toEmail, String name) {

        String subject = "Welcome to Homesteader!";

        String body = "Hello " + name + ",\n\n"
                + "Welcome to Homesteader!\n\n"
                + "Your registration was successful.\n"
                + "Thank you for joining us.\n\n"
                + "Regards,\nHomesteader Team";

        sendNotification(toEmail, subject, body, "registration");
    }

    @Async("emailTaskExecutor")
    public void sendLoginNotification(String toEmail, String name) {

        String subject = "New sign-in to your Homesteader account";

        String body = "Hello " + name + ",\n\n"
                + "Your Homesteader account was just signed in to.\n"
                + "If this was not you, please change your password.\n\n"
                + "Regards,\nHomesteader Team";

        sendNotification(toEmail, subject, body, "login notification");
    }

    @Async("emailTaskExecutor")
    public void sendPasswordResetEmail(
            String toEmail, String name, String resetLink) {

        String subject = "Reset your Homesteader password";

        String body = "Hello " + name + ",\n\n"
                + "Use the link below to set a new password. "
                + "It expires in 30 minutes.\n\n"
                + resetLink + "\n\n"
                + "If you did not request this, you can ignore this email.\n\n"
                + "Regards,\nHomesteader Team";

        sendNotification(toEmail, subject, body, "password reset");
    }

    private void sendNotification(
            String toEmail, String subject, String body, String emailType) {

        try {
            Map<String, Object> message = Map.of(
                    "From", Map.of(
                            "Email", fromEmail,
                            "Name", fromName
                    ),
                    "To", List.of(
                            Map.of("Email", toEmail)
                    ),
                    "Subject", subject,
                    "TextPart", body
            );

            Map<String, Object> requestBody = Map.of(
                    "Messages", List.of(message)
            );

            String json = objectMapper.writeValueAsString(requestBody);

            String credentials = apiKey + ":" + apiSecret;

            String encodedCredentials = Base64.getEncoder()
                    .encodeToString(
                            credentials.getBytes(StandardCharsets.UTF_8)
                    );

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.mailjet.com/v3.1/send"))
                    .timeout(Duration.ofSeconds(30))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Basic " + encodedCredentials)
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() >= 200
                    && response.statusCode() < 300) {

                logger.info("Mailjet response: {}", response.body());

                if (response.body().contains("\"Status\":\"success\"")) {
                    logger.info("Mailjet accepted {} email for {}",
                            emailType, toEmail);
                } else {
                    logger.error("Mailjet did not confirm successful processing: {}",
                            response.body());
                }

            } else {
                logger.error("Mailjet rejected email. Status: {}, Response: {}",
                        response.statusCode(), response.body());
            }

        } catch (Exception exception) {
            logger.error("Could not send {} email to {}",
                    emailType, toEmail, exception);
        }
    }
}
