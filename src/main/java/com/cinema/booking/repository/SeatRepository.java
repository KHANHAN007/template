package com.cinema.booking.repository;

import com.cinema.booking.domain.Seat;
import jakarta.persistence.LockModeType;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SeatRepository extends JpaRepository<Seat, Long> {

    List<Seat> findByShowtimeIdOrderByRowLabelAscSeatNumberAsc(Long showtimeId);

    long countByShowtimeId(Long showtimeId);

    long countByShowtimeIdAndStatus(Long showtimeId, String status);

    void deleteByShowtimeId(Long showtimeId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        select s from Seat s
        where s.showtime.id = :showtimeId
          and s.seatCode in :seatCodes
        order by s.rowLabel asc, s.seatNumber asc
    """)
    List<Seat> lockByShowtimeAndSeatCodes(@Param("showtimeId") Long showtimeId, @Param("seatCodes") Collection<String> seatCodes);
}
