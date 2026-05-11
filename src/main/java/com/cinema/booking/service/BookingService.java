package com.cinema.booking.service;

import com.cinema.booking.domain.AppUser;
import com.cinema.booking.domain.Booking;
import com.cinema.booking.domain.BookingSeat;
import com.cinema.booking.domain.Payment;
import com.cinema.booking.domain.Seat;
import com.cinema.booking.domain.Showtime;
import com.cinema.booking.dto.BookingSession;
import com.cinema.booking.repository.BookingSeatRepository;
import com.cinema.booking.repository.BookingRepository;
import com.cinema.booking.repository.PaymentRepository;
import com.cinema.booking.repository.SeatRepository;
import com.cinema.booking.repository.ShowtimeRepository;
import jakarta.transaction.Transactional;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final ShowtimeRepository showtimeRepository;
    private final SeatRepository seatRepository;
    private final BookingSeatRepository bookingSeatRepository;
    private final ShowtimeService showtimeService;

    public BookingService(
        BookingRepository bookingRepository,
        PaymentRepository paymentRepository,
        ShowtimeRepository showtimeRepository,
        SeatRepository seatRepository,
        BookingSeatRepository bookingSeatRepository,
        ShowtimeService showtimeService
    ) {
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.showtimeRepository = showtimeRepository;
        this.seatRepository = seatRepository;
        this.bookingSeatRepository = bookingSeatRepository;
        this.showtimeService = showtimeService;
    }

    public BigDecimal calculateTotal(Showtime showtime, List<String> seatIds) {
        return seatIds.stream()
            .map(seatId -> showtimeService.priceForSeat(showtime, seatId))
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    @Transactional
    public BookingSession buildCheckoutSession(Long showtimeId, List<String> selectedSeatCodes) {
        Showtime showtime = showtimeService.get(showtimeId);
        List<String> seatCodes = verifySelection(showtime, selectedSeatCodes);
        BookingSession session = new BookingSession();
        session.setShowtimeId(showtimeId);
        session.setSeatIds(seatCodes);
        session.setTotalPrice(calculateTotal(showtime, seatCodes));
        return session;
    }

    public List<Booking> findByUser(AppUser user) {
        return bookingRepository.findByUserIdOrderByBookingDateDesc(user.getId());
    }

    public List<Booking> findRecent() {
        return bookingRepository.findRecentWithDetails().stream().limit(10).toList();
    }

    public Booking findByCode(String code) {
        return bookingRepository.findByBookingCode(code)
            .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy booking"));
    }

    public Booking findById(Long id) {
        return bookingRepository.findAdminDetailById(id)
            .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy booking"));
    }

    public List<Booking> searchAdmin(String query, String bookingStatus, String paymentStatus) {
        return bookingRepository.searchAdmin(textOrNull(query), textOrNull(bookingStatus), textOrNull(paymentStatus));
    }

    public Booking findUserBooking(String bookingCode, AppUser user) {
        Booking booking = findByCode(bookingCode);
        if (user == null || booking.getUser() == null || !booking.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Bạn không có quyền xem vé này");
        }
        return booking;
    }

    public boolean canCancel(Booking booking) {
        if (booking == null || booking.getShowtime() == null) {
            return false;
        }
        if ("cancelled".equalsIgnoreCase(booking.getBookingStatus())) {
            return false;
        }
        LocalDateTime startAt = showtimeStartAt(booking.getShowtime());
        return startAt != null && LocalDateTime.now().plusHours(24).isBefore(startAt);
    }

    @Transactional
    public Booking cancelUserBooking(String bookingCode, AppUser user) {
        Booking booking = findUserBooking(bookingCode, user);
        if (!canCancel(booking)) {
            throw new IllegalArgumentException("Chỉ có thể hủy vé trước giờ chiếu ít nhất 24 giờ");
        }

        Showtime showtime = showtimeRepository.findForBooking(booking.getShowtime().getId())
            .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy suất chiếu"));
        List<String> seatIds = normalizeSeatIds(booking.getSeatIds());
        List<Seat> lockedSeats = seatRepository.lockByShowtimeAndSeatCodes(showtime.getId(), seatIds);
        if (lockedSeats.size() != seatIds.size()) {
            throw new IllegalArgumentException("Không tìm thấy đầy đủ ghế cần hủy");
        }

        lockedSeats.forEach(seat -> seat.setStatus(Seat.AVAILABLE));
        seatRepository.saveAll(lockedSeats);
        bookingSeatRepository.deleteByBookingId(booking.getId());

        int currentAvailable = showtime.getAvailableSeats() == null ? 0 : showtime.getAvailableSeats();
        int totalSeats = showtime.getTotalSeats() == null ? currentAvailable + lockedSeats.size() : showtime.getTotalSeats();
        showtime.setAvailableSeats(Math.min(totalSeats, currentAvailable + lockedSeats.size()));
        showtimeRepository.save(showtime);

        booking.setBookingStatus("cancelled");
        booking.setPaymentStatus("refunded");
        booking.setUsed(false);
        paymentRepository.findByBookingId(booking.getId()).forEach(payment -> {
            payment.setPaymentStatus("refunded");
            paymentRepository.save(payment);
        });
        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking cancelByAdmin(Long bookingId) {
        Booking booking = findById(bookingId);
        if ("cancelled".equalsIgnoreCase(booking.getBookingStatus())) {
            return booking;
        }
        Showtime showtime = showtimeRepository.findForBooking(booking.getShowtime().getId())
            .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy suất chiếu"));
        List<String> seatIds = normalizeSeatIds(booking.getSeatIds());
        List<Seat> lockedSeats = seatRepository.lockByShowtimeAndSeatCodes(showtime.getId(), seatIds);
        if (lockedSeats.size() != seatIds.size()) {
            throw new IllegalArgumentException("Không tìm thấy đầy đủ ghế cần hủy");
        }

        lockedSeats.forEach(seat -> seat.setStatus(Seat.AVAILABLE));
        seatRepository.saveAll(lockedSeats);
        bookingSeatRepository.deleteByBookingId(booking.getId());

        int currentAvailable = showtime.getAvailableSeats() == null ? 0 : showtime.getAvailableSeats();
        int totalSeats = showtime.getTotalSeats() == null ? currentAvailable + lockedSeats.size() : showtime.getTotalSeats();
        showtime.setAvailableSeats(Math.min(totalSeats, currentAvailable + lockedSeats.size()));
        showtimeRepository.save(showtime);

        booking.setBookingStatus("cancelled");
        booking.setPaymentStatus("refunded");
        booking.setUsed(false);
        paymentRepository.findByBookingId(booking.getId()).forEach(payment -> {
            payment.setPaymentStatus("refunded");
            paymentRepository.save(payment);
        });
        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking confirmCheckout(AppUser user, BookingSession session, String paymentMethod) {
        return confirmCheckout(user, session, paymentMethod, null);
    }

    @Transactional
    public Booking confirmCheckout(AppUser user, BookingSession session, String paymentMethod, String transactionId) {
        Showtime showtime = showtimeRepository.findForBooking(session.getShowtimeId())
            .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy suất chiếu"));

        showtimeService.ensureSeats(showtime);
        List<String> seatIds = normalizeSeatIds(session.getSeatIds());
        List<Seat> lockedSeats = seatRepository.lockByShowtimeAndSeatCodes(showtime.getId(), seatIds);
        validateLockedSeats(seatIds, lockedSeats);

        BigDecimal total = lockedSeats.stream()
            .map(Seat::getPrice)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        Booking booking = new Booking();
        booking.setUser(user);
        booking.setShowtime(showtime);
        booking.setSeatIds(seatIds);
        booking.setTotalPrice(total);
        booking.setPaymentMethod(paymentMethod);
        booking.setBookingStatus("confirmed");
        booking.setPaymentStatus("completed");
        booking.setBookingDate(LocalDateTime.now());
        booking.setBookingCode(generateBookingCode());
        booking.setExpiryTime(LocalDateTime.now().plusMinutes(5));
        booking.setUsed(false);
        bookingRepository.save(booking);

        List<BookingSeat> bookingSeats = lockedSeats.stream()
            .map(seat -> bookingSeat(booking, showtime, seat))
            .toList();
        bookingSeatRepository.saveAll(bookingSeats);

        lockedSeats.forEach(seat -> seat.setStatus(Seat.BOOKED));
        seatRepository.saveAll(lockedSeats);

        int availableSeats = showtime.getAvailableSeats() == null ? 0 : showtime.getAvailableSeats();
        showtime.setAvailableSeats(Math.max(0, availableSeats - lockedSeats.size()));
        showtimeRepository.save(showtime);

        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setAmount(total);
        payment.setPaymentMethod(paymentMethod);
        payment.setPaymentStatus("completed");
        payment.setPaymentDate(LocalDateTime.now());
        payment.setTransactionId(transactionId == null || transactionId.isBlank()
            ? "TXN" + booking.getId() + "_" + System.currentTimeMillis()
            : transactionId);
        paymentRepository.save(payment);

        return booking;
    }

    @Transactional
    public List<String> verifySelection(Showtime showtime, List<String> requestedSeats) {
        List<String> requested = normalizeSeatIds(requestedSeats);
        showtimeService.ensureSeats(showtime);
        Set<String> unavailable = new HashSet<>();
        List<Seat> seats = seatRepository.lockByShowtimeAndSeatCodes(showtime.getId(), requested);
        if (seats.size() != requested.size()) {
            throw new IllegalArgumentException("Danh sách ghế không hợp lệ");
        }
        for (Seat seat : seats) {
            if (!Seat.AVAILABLE.equals(seat.getStatus())) {
                unavailable.add(seat.getSeatCode());
            }
        }
        if (!unavailable.isEmpty()) {
            throw new IllegalArgumentException("Một số ghế đã được đặt: " + String.join(", ", unavailable));
        }
        int availableSeats = showtime.getAvailableSeats() == null ? 0 : showtime.getAvailableSeats();
        if (availableSeats < requested.size()) {
            throw new IllegalArgumentException("Không đủ ghế trống");
        }
        return requested;
    }

    private List<String> normalizeSeatIds(List<String> seatIds) {
        if (seatIds == null || seatIds.isEmpty()) {
            throw new IllegalArgumentException("Vui lòng chọn ít nhất 1 ghế");
        }
        List<String> normalized = seatIds.stream()
            .filter(seatId -> seatId != null && !seatId.isBlank())
            .map(String::trim)
            .toList();
        Set<String> unique = new HashSet<>(normalized);
        if (normalized.isEmpty() || unique.size() != normalized.size()) {
            throw new IllegalArgumentException("Danh sách ghế không hợp lệ");
        }
        return new ArrayList<>(normalized);
    }

    private void validateLockedSeats(List<String> requestedSeatIds, List<Seat> lockedSeats) {
        if (lockedSeats.size() != requestedSeatIds.size()) {
            throw new IllegalArgumentException("Danh sách ghế không hợp lệ");
        }
        List<String> unavailable = lockedSeats.stream()
            .filter(seat -> !Seat.AVAILABLE.equals(seat.getStatus()))
            .map(Seat::getSeatCode)
            .toList();
        if (!unavailable.isEmpty()) {
            throw new IllegalArgumentException("Một số ghế đã được đặt: " + String.join(", ", unavailable));
        }
    }

    private BookingSeat bookingSeat(Booking booking, Showtime showtime, Seat seat) {
        BookingSeat bookingSeat = new BookingSeat();
        bookingSeat.setBooking(booking);
        bookingSeat.setShowtime(showtime);
        bookingSeat.setSeat(seat);
        bookingSeat.setSeatCode(seat.getSeatCode());
        bookingSeat.setSeatType(seat.getType());
        bookingSeat.setPrice(seat.getPrice());
        return bookingSeat;
    }

    private LocalDateTime showtimeStartAt(Showtime showtime) {
        if (showtime.getStartTime() != null) {
            return showtime.getStartTime();
        }
        if (showtime.getDate() != null && showtime.getTime() != null) {
            return LocalDateTime.of(showtime.getDate(), showtime.getTime());
        }
        return null;
    }

    public BigDecimal totalCompletedRevenue() {
        return bookingRepository.totalCompletedRevenue();
    }

    public long countBookings() {
        return bookingRepository.count();
    }

    public long countCustomers() {
        return bookingRepository.countDistinctCustomers();
    }

    private String textOrNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private String generateBookingCode() {
        String date = DateTimeFormatter.ofPattern("yyyyMMdd")
            .withZone(ZoneId.systemDefault())
            .format(Instant.now());
        return "BK" + date + System.currentTimeMillis() % 1000000;
    }
}
