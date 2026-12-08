package com.example.demo.config;

import com.example.demo.Repos.UserRepo;
import com.example.demo.entitys.Users;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.SecurityFilterChain;

import java.util.UUID;

@Configuration
public class SecurityConfig {

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, UserRepo userRepo) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/**", "/oauth2/**", "/login/**").permitAll()
                .anyRequest().permitAll()
            )
            .oauth2Login(oauth2 -> oauth2
                .successHandler((request, response, authentication) -> {
                    OAuth2User oauthUser = (OAuth2User) authentication.getPrincipal();
                    String email = oauthUser.getAttribute("email");
                    String name = oauthUser.getAttribute("name");

                    Users user = userRepo.findByUemail(email).orElseGet(() -> {
                        Users newUser = new Users();
                        newUser.setUid(UUID.randomUUID().toString());
                        newUser.setUnmae(name != null ? name : "Farmer");
                        newUser.setUemail(email);
                        newUser.setPreferredLanguage("en");
                        return userRepo.save(newUser);
                    });

                    request.getSession(true).setAttribute("loggedInUser", user);
                    response.sendRedirect(frontendUrl + "/dashboard?oauth=success");
                })
            );

        return http.build();
    }
}
