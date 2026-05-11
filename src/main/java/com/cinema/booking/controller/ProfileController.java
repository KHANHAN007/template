package com.cinema.booking.controller;

import com.cinema.booking.domain.Booking;
import com.cinema.booking.service.BookingService;
import com.cinema.booking.service.ProfileViewService;
import com.cinema.booking.service.UserService;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class ProfileController {

    private final ProfileViewService profileViewService;
    private final BookingService bookingService;
    private final UserService userService;

    public ProfileController(ProfileViewService profileViewService, BookingService bookingService, UserService userService) {
        this.profileViewService = profileViewService;
        this.bookingService = bookingService;
        this.userService = userService;
    }

    @GetMapping({"/profile", "/my-bookings"})
    public String profile(Authentication authentication, Model model) {
        var page = profileViewService.profilePage(authentication);
        model.addAttribute("user", page.user());
        model.addAttribute("bookings", page.bookings());
        return "user/profile";
    }

    @GetMapping({"/my-bookings/{bookingCode}", "/profile/bookings/{bookingCode}"})
    public String detail(@PathVariable String bookingCode, Authentication authentication, Model model, RedirectAttributes redirectAttributes) {
        try {
            Booking booking = bookingService.findUserBooking(bookingCode, userService.getCurrentUser(authentication));
            model.addAttribute("booking", booking);
            model.addAttribute("canCancel", bookingService.canCancel(booking));
            return "user/booking-detail";
        } catch (IllegalArgumentException ex) {
            redirectAttributes.addFlashAttribute("errorMessage", ex.getMessage());
            return "redirect:/profile";
        }
    }

    @PostMapping({"/my-bookings/{bookingCode}/cancel", "/profile/bookings/{bookingCode}/cancel"})
    public String cancel(@PathVariable String bookingCode, Authentication authentication, RedirectAttributes redirectAttributes) {
        try {
            bookingService.cancelUserBooking(bookingCode, userService.getCurrentUser(authentication));
            redirectAttributes.addFlashAttribute("successMessage", "Đã hủy vé và giải phóng ghế thành công");
        } catch (IllegalArgumentException ex) {
            redirectAttributes.addFlashAttribute("errorMessage", ex.getMessage());
        }
        return "redirect:/my-bookings/" + bookingCode;
    }
}
