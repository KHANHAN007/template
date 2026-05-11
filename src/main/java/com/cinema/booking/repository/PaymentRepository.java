package com.cinema.booking.repository;

import com.cinema.booking.domain.Payment;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    boolean existsByBookingBookingCode(String bookingCode);

    boolean existsByBookingId(Long bookingId);

    List<Payment> findByBookingId(Long bookingId);
}
