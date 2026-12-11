
package com.example.demo.config;

import com.example.demo.Repos.UserRepo;
import com.example.demo.entitys.Users;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.beans.factory.annotation.Value;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.Customizer;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;
import java.util.UUID;

@Configuration
public class SecurityConfig {

    @Value("${app.frontend-url:https://hometraders-project-springboot.netlify.app}")
    private String frontendUrl;

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            UserRepo userRepo) throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .cors(Customizer.withDefaults())
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
            )

            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/api/**",
                    "/oauth2/**",
                    "/login/**"
                ).permitAll()
                .anyRequest().permitAll()
            )

            .oauth2Login(oauth2 -> oauth2

                .successHandler((request, response, authentication) -> {

                    OAuth2User oauthUser =
                        (OAuth2User) authentication.getPrincipal();

                    String email = oauthUser.getAttribute("email");
                    String name = oauthUser.getAttribute("name");

                    Users user = userRepo.findByUemail(email)
                        .orElseGet(() -> {

                            Users newUser = new Users();

                            newUser.setUid(UUID.randomUUID().toString());

                            newUser.setUnmae(
                                name != null ? name : "Farmer"
                            );

                            newUser.setUemail(email);
                            newUser.setPreferredLanguage("en");

                            return userRepo.save(newUser);
                        });

                    request.getSession(true)
                        .setAttribute("loggedInUserId", user.getUid());

                    response.sendRedirect(
                        frontendUrl.replaceAll("/+$", "")
                        + "/dashboard?oauth=success"
                    );
                })

                .failureHandler((request, response, exception) -> {

                    response.sendRedirect(
                        frontendUrl.replaceAll("/+$", "")
                        + "/dashboard?oauth=error"
                    );
                })
            );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOriginPatterns(List.of(
            frontendUrl.replaceAll("/+$", ""),
            "http://localhost:5173",
            "http://localhost:3000",

            "https://hometraders-project-springboot.netlify.app",
            "https://*--hometraders-project-springboot.netlify.app"

        ));

        configuration.setAllowedMethods(List.of(
            "GET",
            "POST",
            "PUT",
            "PATCH", 	
            "DELETE",
            "OPTIONS"
        ));

        configuration.setAllowedHeaders(List.of("*"));

        configuration.setAllowCredentials(true);

        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
            new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}
