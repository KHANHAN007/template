package com.cinema.booking.controller;

import com.cinema.booking.domain.AppUser;
import com.cinema.booking.domain.Booking;
import com.cinema.booking.domain.Theater;
import com.cinema.booking.domain.Showtime;
import com.cinema.booking.dto.BookingSession;
import com.cinema.booking.dto.SeatView;
import com.cinema.booking.service.BookingService;
import com.cinema.booking.service.ShowtimeService;
import com.cinema.booking.service.UserService;
import com.cinema.booking.service.VnpayService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class BookingController {

    private static final String BOOKING_SESSION_KEY = "bookingSession";

    private final ShowtimeService showtimeService;
    private final BookingService bookingService;
    private final UserService userService;
    private final VnpayService vnpayService;

    public BookingController(
        ShowtimeService showtimeService,
        BookingService bookingService,
        UserService userService,
        VnpayService vnpayService
    ) {
        this.showtimeService = showtimeService;
        this.bookingService = bookingService;
        this.userService = userService;
        this.vnpayService = vnpayService;
    }

    @GetMapping("/booking/{showtimeId}")
    public String booking(@PathVariable Long showtimeId, Model model) {
        Showtime showtime = showtimeService.get(showtimeId);
        Map<String, List<SeatView>> seatsByRow = showtimeService.buildSeatMap(showtime).stream()
            .collect(Collectors.groupingBy(SeatView::row, java.util.LinkedHashMap::new, Collectors.toList()));
        model.addAttribute("showtime", showtime);
        model.addAttribute("movie", showtime.getMovie());
        model.addAttribute("cinema", resolveCinema(showtime));
        model.addAttribute("seatsByRow", seatsByRow);
        return "user/booking";
    }

    @PostMapping("/booking/{showtimeId}/payment")
    public String preparePayment(
        @PathVariable Long showtimeId,
        @RequestParam(name = "seatIds", required = false) List<String> seatIds,
        HttpSession httpSession,
        RedirectAttributes redirectAttributes
    ) {
        try {
            storeDraft(httpSession, bookingService.buildCheckoutSession(showtimeId, seatIds));
            return "redirect:/payment";
        } catch (IllegalArgumentException ex) {
            redirectAttributes.addFlashAttribute("errorMessage", ex.getMessage());
            return "redirect:/booking/" + showtimeId;
        }
    }

    @GetMapping("/payment")
    public String payment(HttpSession httpSession, Model model, RedirectAttributes redirectAttributes) {
        BookingSession session = currentDraft(httpSession);
        if (session == null || session.getSeatIds().isEmpty()) {
            redirectAttributes.addFlashAttribute("errorMessage", "Vui lòng chọn ghế trước khi thanh toán");
            return "redirect:/movies";
        }
        Showtime showtime = showtimeService.get(session.getShowtimeId());
        model.addAttribute("bookingSession", session);
        model.addAttribute("showtime", showtime);
        model.addAttribute("movie", showtime.getMovie());
        model.addAttribute("cinema", resolveCinema(showtime));
        return "user/payment";
    }

    @PostMapping("/payment/confirm")
    public String confirmPayment(
        @RequestParam(required = false) String paymentMethod,
        HttpSession httpSession,
        HttpServletRequest request,
        Authentication authentication,
        RedirectAttributes redirectAttributes
    ) {
        BookingSession session = currentDraft(httpSession);
        AppUser user = userService.getCurrentUser(authentication);
        if (session == null || user == null) {
            return "redirect:/movies";
        }
        if (paymentMethod == null || paymentMethod.isBlank()) {
            redirectAttributes.addFlashAttribute("errorMessage", "Vui lòng chọn phương thức thanh toán");
            return "redirect:/payment";
        }
        if ("VnPay".equalsIgnoreCase(paymentMethod) || "VNPAY".equalsIgnoreCase(paymentMethod)) {
            try {
                String paymentUrl = vnpayService.createPaymentUrl(session, request);
                storeDraft(httpSession, session);
                return "redirect:" + paymentUrl;
            } catch (IllegalStateException ex) {
                redirectAttributes.addFlashAttribute("errorMessage", ex.getMessage());
                return "redirect:/payment";
            }
        }
        try {
            Booking booking = bookingService.confirmCheckout(user, session, paymentMethod);
            clearDraft(httpSession);
            return "redirect:/payment/success/" + booking.getBookingCode();
        } catch (IllegalArgumentException ex) {
            redirectAttributes.addFlashAttribute("errorMessage", ex.getMessage());
            return "redirect:/booking/" + session.getShowtimeId();
        }
    }

    @GetMapping("/payment/vnpay-return")
    public String vnpayReturn(
        HttpServletRequest request,
        HttpSession httpSession,
        Authentication authentication,
        RedirectAttributes redirectAttributes
    ) {
        BookingSession session = currentDraft(httpSession);
        AppUser user = userService.getCurrentUser(authentication);
        if (session == null || user == null) {
            redirectAttributes.addFlashAttribute("errorMessage", "Phiên thanh toán đã hết hạn");
            return "redirect:/movies";
        }

        var result = vnpayService.verifyReturn(request.getParameterMap(), session);
        if (!result.valid() || !result.success()) {
            redirectAttributes.addFlashAttribute("errorMessage", result.message());
            return "redirect:/payment";
        }

        try {
            Booking booking = bookingService.confirmCheckout(user, session, "VNPAY", result.transactionId());
            clearDraft(httpSession);
            return "redirect:/payment/success/" + booking.getBookingCode();
        } catch (IllegalArgumentException ex) {
            clearDraft(httpSession);
            redirectAttributes.addFlashAttribute("errorMessage", ex.getMessage());
            return "redirect:/booking/" + session.getShowtimeId();
        }
    }

    @GetMapping("/payment/success/{bookingCode}")
    public String success(@PathVariable String bookingCode, Model model, Principal principal) {
        Booking booking = bookingService.findByCode(bookingCode);
        if (!booking.getUser().getEmail().equalsIgnoreCase(principal.getName())) {
            return "redirect:/profile";
        }
        model.addAttribute("booking", booking);
        return "user/payment-success";
    }

    private void storeDraft(HttpSession httpSession, BookingSession session) {
        httpSession.setAttribute(BOOKING_SESSION_KEY, session);
    }

    private BookingSession currentDraft(HttpSession httpSession) {
        return (BookingSession) httpSession.getAttribute(BOOKING_SESSION_KEY);
    }

    private void clearDraft(HttpSession httpSession) {
        httpSession.removeAttribute(BOOKING_SESSION_KEY);
    }

    private Theater resolveCinema(Showtime showtime) {
        if (showtime.getTheater() != null) {
            return showtime.getTheater();
        }
        return showtime.getScreen() == null ? null : showtime.getScreen().getTheater();
    }
}
