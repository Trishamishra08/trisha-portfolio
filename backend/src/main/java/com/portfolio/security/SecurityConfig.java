package com.portfolio.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.config.AppProperties;
import com.portfolio.exception.GlobalExceptionHandler;
import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

/**
 * Stateless: the only state is a signed JWT in an httpOnly, SameSite=Strict cookie.
 * Everything under /api/v1/admin (and /auth/me) needs it; the public site and contact form don't.
 */
@Configuration
public class SecurityConfig {

  @Bean
  PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder(12);
  }

  @Bean
  SecurityFilterChain filterChain(HttpSecurity http, AppProperties props, JwtService jwt, ObjectMapper mapper) throws Exception {
    http.csrf(AbstractHttpConfigurer::disable) // SameSite=Strict cookies + OriginCheckFilter instead
        .cors(Customizer.withDefaults())
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(a -> a.requestMatchers("/api/v1/admin/**", "/api/v1/auth/me").authenticated().anyRequest().permitAll())
        .exceptionHandling(e -> e
            .authenticationEntryPoint((req, res, ex) -> GlobalExceptionHandler.write(mapper, res, HttpStatus.UNAUTHORIZED, "Unauthorized"))
            .accessDeniedHandler((req, res, ex) -> GlobalExceptionHandler.write(mapper, res, HttpStatus.FORBIDDEN, "Forbidden")))
        // uploads must be embeddable by the site, which lives on another origin
        .headers(h -> h.crossOriginResourcePolicy(c -> c.policy(org.springframework.security.web.header.writers.CrossOriginResourcePolicyHeaderWriter.CrossOriginResourcePolicy.CROSS_ORIGIN)));

    var rateLimit = new RateLimitFilter(props.rateLimit(), mapper);
    http.addFilterAfter(rateLimit, CorsFilter.class)
        .addFilterAfter(new OriginCheckFilter(props.corsOrigins(), mapper), RateLimitFilter.class)
        .addFilterBefore(new JwtAuthFilter(jwt), UsernamePasswordAuthenticationFilter.class);
    return http.build();
  }

  @Bean
  CorsConfigurationSource corsConfigurationSource(AppProperties props) {
    var cfg = new CorsConfiguration();
    cfg.setAllowedOrigins(props.corsOrigins());
    cfg.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
    cfg.setAllowedHeaders(List.of(HttpHeaders.CONTENT_TYPE, HttpHeaders.IF_NONE_MATCH, HttpHeaders.ACCEPT));
    cfg.setExposedHeaders(List.of(HttpHeaders.ETAG));
    cfg.setAllowCredentials(true);
    cfg.setMaxAge(3600L);
    var source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", cfg);
    return source;
  }
}
