
package com.example.demo.config;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Value("${app.frontend-url:https://hometraders-project-springboot.netlify.app}")
    private String frontendUrl;

    @Override
    public void addCorsMappings(CorsRegistry registry) {

        registry.addMapping("/**")
                .allowedOriginPatterns(
                        frontendUrl.replaceAll("/+$", ""),
                        "http://localhost:5173",
                        "http://localhost:3000",
                        "https://hometraders-project-springboot.netlify.app",
                        "https://*--hometraders-project-springboot.netlify.app"
                )
                .allowedMethods(
                        "GET", "POST", "PUT", "PATCH",
                        "DELETE", "OPTIONS"
                )
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}

    
