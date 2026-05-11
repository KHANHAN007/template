package com.cinema.booking.config;

import com.cinema.booking.security.LoginRedirectStrategy;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final LoginRedirectStrategy loginRedirectStrategy;

    public SecurityConfig(LoginRedirectStrategy loginRedirectStrategy) {
        this.loginRedirectStrategy = loginRedirectStrategy;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/",
                    "/movies/**",
                    "/cinemas/**",
                    "/css/**",
                    "/js/**",
                    "/images/**",
                    "/uploads/**",
                    "/assets/**",
                    "/vendor/**",
                    "/bootstrap/**"
                ).permitAll()
                .requestMatchers(HttpMethod.GET, "/login", "/register").anonymous()
                .requestMatchers(HttpMethod.POST, "/login", "/register").anonymous()
                .requestMatchers("/staff/**").hasRole("STAFF")
                .requestMatchers("/admin/**").hasAnyRole("ADMIN", "STAFF")
                .requestMatchers("/booking/**", "/payment/**", "/profile/**", "/my-bookings/**").authenticated()
                .anyRequest().authenticated()
            )
            .formLogin(login -> login
                .loginPage("/login")
                .loginProcessingUrl("/__spring_security_login")
                .usernameParameter("email")
                .passwordParameter("password")
                .successHandler(roleAwareSuccessHandler())
                .failureUrl("/login?error")
                .permitAll()
            )
            .logout(logout -> logout
                .logoutUrl("/logout")
                .logoutSuccessUrl("/")
                .invalidateHttpSession(true)
                .deleteCookies("JSESSIONID")
            )
            .exceptionHandling(exception -> exception
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    String path = request.getRequestURI();
                    if ("/login".equals(path) || "/register".equals(path)) {
                        response.sendRedirect(loginRedirectStrategy.target(SecurityContextHolder.getContext().getAuthentication()));
                        return;
                    }
                    response.sendError(HttpServletResponse.SC_FORBIDDEN);
                })
            )
            .headers(headers -> headers.frameOptions(frame -> frame.sameOrigin()));

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }

    @Bean
    public AuthenticationSuccessHandler roleAwareSuccessHandler() {
        return new AuthenticationSuccessHandler() {
            @Override
            public void onAuthenticationSuccess(
                HttpServletRequest request,
                HttpServletResponse response,
                org.springframework.security.core.Authentication authentication
            ) throws IOException, ServletException {
                response.sendRedirect(loginRedirectStrategy.target(authentication));
            }
        };
    }
}
