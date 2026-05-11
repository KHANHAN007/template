package com.cinema.booking.repository;

import com.cinema.booking.domain.Booking;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @EntityGraph(attributePaths = {"showtime", "showtime.movie", "showtime.theater", "showtime.screen", "showtime.screen.theater"})
    List<Booking> findByUserIdOrderByBookingDateDesc(Long userId);

    @EntityGraph(attributePaths = {"user", "showtime", "showtime.movie", "showtime.theater", "showtime.screen", "showtime.screen.theater"})
    Optional<Booking> findByBookingCode(String bookingCode);

    @EntityGraph(attributePaths = {"user", "showtime", "showtime.movie", "showtime.theater", "showtime.screen", "showtime.screen.theater"})
    @Query("select b from Booking b where b.id = :id")
    Optional<Booking> findAdminDetailById(@Param("id") Long id);

    List<Booking> findByShowtimeIdAndBookingStatus(Long showtimeId, String bookingStatus);

    long countByShowtimeId(Long showtimeId);

    long countByUserId(Long userId);

    @Query("select count(b) from Booking b where b.showtime.movie.id = :movieId")
    long countByMovieId(@Param("movieId") Long movieId);

    @Query("select coalesce(sum(b.totalPrice), 0) from Booking b where b.paymentStatus = 'completed'")
    java.math.BigDecimal totalCompletedRevenue();

    @Query("select count(distinct b.user.id) from Booking b")
    long countDistinctCustomers();

    @Query("""
        select b from Booking b
        join fetch b.user
        join fetch b.showtime st
        join fetch st.movie
        left join fetch st.theater
        order by b.bookingDate desc
    """)
    List<Booking> findRecentWithDetails();

    @Query("""
        select distinct b from Booking b
        join fetch b.user
        join fetch b.showtime st
        join fetch st.movie
        left join fetch st.theater
    """)
    List<Booking> findAllWithDetails();

    @Query("""
        select distinct b from Booking b
        join fetch b.user u
        join fetch b.showtime st
        join fetch st.movie m
        left join fetch st.theater t
        where (:query is null
               or lower(b.bookingCode) like lower(concat('%', :query, '%'))
               or lower(u.email) like lower(concat('%', :query, '%'))
               or lower(u.fullName) like lower(concat('%', :query, '%'))
               or lower(m.title) like lower(concat('%', :query, '%')))
          and (:bookingStatus is null or b.bookingStatus = :bookingStatus)
          and (:paymentStatus is null or b.paymentStatus = :paymentStatus)
        order by b.bookingDate desc
    """)
    List<Booking> searchAdmin(
        @Param("query") String query,
        @Param("bookingStatus") String bookingStatus,
        @Param("paymentStatus") String paymentStatus
    );
}
