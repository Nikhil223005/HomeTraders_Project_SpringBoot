
package com.example.demo.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {

        registry.addMapping("/**")
                .allowedOrigins(
                        "http://localhost:5173",
                        "http://localhost:3000",
                        "https://hometraders-project-springboot.netlify.app",
                        "https://6b0bfabbd8fb250eb680efe2--hometraders-project-springboot.netlify.app",
                        "https://6b0bfc3399f9ac84a421da64--hometraders-project-springboot.netlify.app",
                        "https://6b0c17387a5e9b55f11eb6c4--hometraders-project-springboot.netlify.app"
                )
                .allowedOriginPatterns(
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

    
}