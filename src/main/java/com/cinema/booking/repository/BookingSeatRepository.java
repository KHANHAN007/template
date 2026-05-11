package com.cinema.booking.repository;

import com.cinema.booking.domain.BookingSeat;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingSeatRepository extends JpaRepository<BookingSeat, Long> {

    void deleteByShowtimeId(Long showtimeId);

    List<BookingSeat> findByBookingId(Long bookingId);

    void deleteByBookingId(Long bookingId);

    boolean existsByShowtimeIdAndSeatCode(Long showtimeId, String seatCode);
}
