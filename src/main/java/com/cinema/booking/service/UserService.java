package com.cinema.booking.service;

import com.cinema.booking.domain.AppUser;
import com.cinema.booking.dto.UserEditRequest;
import com.cinema.booking.repository.BookingRepository;
import com.cinema.booking.repository.UserRepository;
import jakarta.transaction.Transactional;
import java.util.List;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;

    public UserService(UserRepository userRepository, BookingRepository bookingRepository) {
        this.userRepository = userRepository;
        this.bookingRepository = bookingRepository;
    }

    public AppUser getCurrentUser(Authentication authentication) {
        return currentAccount(authentication);
    }

    public AppUser currentAccount(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated() || authentication instanceof AnonymousAuthenticationToken) {
            return null;
        }
        return userRepository.findByEmailIgnoreCase(authentication.getName()).orElse(null);
    }

    public long countUsers() {
        return userRepository.count();
    }

    public List<AppUser> searchAdmin(String query, String role, String status, String membershipLevel) {
        return userRepository.searchAdmin(textOrNull(query), textOrNull(role), textOrNull(status), textOrNull(membershipLevel));
    }

    public AppUser get(Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng"));
    }

    @Transactional
    public AppUser updateFromAdmin(UserEditRequest request, AppUser currentUser) {
        AppUser user = get(request.getId());
        String normalizedEmail = request.getEmail().trim();
        userRepository.findByEmailIgnoreCase(normalizedEmail)
            .filter(existing -> !existing.getId().equals(user.getId()))
            .ifPresent(existing -> {
                throw new IllegalStateException("Email đã được sử dụng");
            });
        if (currentUser != null && currentUser.getId().equals(user.getId()) && !"ACTIVE".equalsIgnoreCase(request.getStatus())) {
            throw new IllegalStateException("Không thể khóa tài khoản đang đăng nhập");
        }
        if (currentUser != null && currentUser.getId().equals(user.getId()) && !"ROLE_ADMIN".equals(request.getRole())) {
            throw new IllegalStateException("Không thể tự hạ quyền admin của tài khoản đang đăng nhập");
        }
        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPhone(textOrNull(request.getPhone()));
        user.setRole(request.getRole());
        user.setStatus(request.getStatus());
        user.setMembershipLevel(request.getMembershipLevel());
        user.setPoints(request.getPoints() == null ? 0 : request.getPoints());
        return userRepository.save(user);
    }

    @Transactional
    public void disable(Long id, AppUser currentUser) {
        AppUser user = get(id);
        if (currentUser != null && currentUser.getId().equals(user.getId())) {
            throw new IllegalStateException("Không thể khóa tài khoản đang đăng nhập");
        }
        user.setStatus("INACTIVE");
        userRepository.save(user);
    }

    @Transactional
    public void delete(Long id, AppUser currentUser) {
        AppUser user = get(id);
        if (currentUser != null && currentUser.getId().equals(user.getId())) {
            throw new IllegalStateException("Không thể xóa tài khoản đang đăng nhập");
        }
        if (bookingRepository.countByUserId(id) > 0) {
            throw new IllegalStateException("Không thể xóa người dùng đã có booking. Hãy khóa tài khoản thay thế");
        }
        userRepository.delete(user);
    }

    public UserEditRequest toEditRequest(AppUser user) {
        UserEditRequest request = new UserEditRequest();
        request.setId(user.getId());
        request.setFullName(user.getFullName());
        request.setEmail(user.getEmail());
        request.setPhone(user.getPhone());
        request.setRole(user.getRole());
        request.setStatus(user.getStatus());
        request.setMembershipLevel(user.getMembershipLevel());
        request.setPoints(user.getPoints());
        return request;
    }

    private String textOrNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
