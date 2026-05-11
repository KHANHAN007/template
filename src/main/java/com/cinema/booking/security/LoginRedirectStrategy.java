package com.cinema.booking.security;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@Component
public class LoginRedirectStrategy {

    public String target(Authentication authentication) {
        return hasBackOfficeRole(authentication) ? "/admin/dashboard" : "/";
    }

    private boolean hasBackOfficeRole(Authentication authentication) {
        return authentication != null && authentication.getAuthorities().stream()
            .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()) || "ROLE_STAFF".equals(authority.getAuthority()));
    }
}
