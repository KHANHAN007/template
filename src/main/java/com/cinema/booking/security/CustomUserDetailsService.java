package com.cinema.booking.security;

import com.cinema.booking.domain.AppUser;
import com.cinema.booking.repository.UserRepository;
import java.util.Collection;
import java.util.List;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        AppUser user = userRepository.findByEmailIgnoreCase(username)
            .orElseThrow(() -> new UsernameNotFoundException("Không tìm thấy tài khoản"));
        return new CinemaUserDetails(user);
    }

    public static class CinemaUserDetails implements UserDetails {

        private final AppUser user;

        public CinemaUserDetails(AppUser user) {
            this.user = user;
        }

        public AppUser getUser() {
            return user;
        }

        @Override
        public Collection<? extends GrantedAuthority> getAuthorities() {
            String role = user.getRole() == null || user.getRole().isBlank() ? "ROLE_USER" : user.getRole();
            return List.of(new SimpleGrantedAuthority(role));
        }

        @Override
        public String getPassword() {
            return user.getPassword();
        }

        @Override
        public String getUsername() {
            return user.getEmail();
        }

        @Override
        public boolean isAccountNonExpired() {
            return true;
        }

        @Override
        public boolean isAccountNonLocked() {
            return !"LOCKED".equalsIgnoreCase(user.getStatus());
        }

        @Override
        public boolean isCredentialsNonExpired() {
            return true;
        }

        @Override
        public boolean isEnabled() {
            return "ACTIVE".equalsIgnoreCase(user.getStatus()) || "active".equalsIgnoreCase(user.getStatus());
        }
    }
}
