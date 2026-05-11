package com.cinema.booking.service;

import com.cinema.booking.domain.AppUser;
import com.cinema.booking.dto.request.RegisterRequest;
import com.cinema.booking.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.validation.BindingResult;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public void validateRegistration(RegisterRequest request, BindingResult bindingResult) {
        String username = request.getUsername() == null ? null : request.getUsername().trim();
        String email = request.getEmail() == null ? null : request.getEmail().trim();
        if (username != null && userRepository.existsByUsernameIgnoreCase(username)) {
            bindingResult.rejectValue("username", "username.exists", "Tên đăng nhập đã được sử dụng");
        }
        if (email != null && userRepository.existsByEmailIgnoreCase(email)) {
            bindingResult.rejectValue("email", "email.exists", "Email đã được sử dụng");
        }
        if (!request.isPasswordConfirmed()) {
            bindingResult.rejectValue("confirmPassword", "password.mismatch", "Mật khẩu không khớp");
        }
    }

    @Transactional
    public AppUser register(RegisterRequest request) {
        AppUser user = new AppUser();
        user.setUsername(request.getUsername().trim());
        user.setFullName(request.getFullName() == null || request.getFullName().isBlank() ? request.getUsername().trim() : request.getFullName().trim());
        user.setEmail(request.getEmail().trim().toLowerCase());
        user.setPhone(request.getPhone());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setDateOfBirth(request.getDateOfBirth());
        user.setGender(request.getGender());
        user.setRole("ROLE_USER");
        user.setMembershipLevel("bronze");
        user.setPoints(0);
        user.setStatus("ACTIVE");
        user.setEmailVerified(true);
        return userRepository.save(user);
    }
}
