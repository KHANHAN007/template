package com.cinema.booking.service;

import com.cinema.booking.domain.AppUser;
import com.cinema.booking.domain.Booking;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class ProfileViewService {

    private final UserService userService;
    private final BookingService bookingService;

    public ProfileViewService(UserService userService, BookingService bookingService) {
        this.userService = userService;
        this.bookingService = bookingService;
    }

    public ProfilePage profilePage(Authentication authentication) {
        AppUser user = userService.currentAccount(authentication);
        return new ProfilePage(user, user == null ? List.of() : bookingService.findByUser(user));
    }

    public record ProfilePage(AppUser user, List<Booking> bookings) {
    }
}
