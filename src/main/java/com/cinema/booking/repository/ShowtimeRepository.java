package com.cinema.booking.repository;

import com.cinema.booking.domain.Showtime;
import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ShowtimeRepository extends JpaRepository<Showtime, Long> {

    @Override
    @EntityGraph(attributePaths = {"movie", "theater", "screen", "screen.theater"})
    List<Showtime> findAll();

    @EntityGraph(attributePaths = {"movie", "theater", "screen", "screen.theater"})
    @Query("select s from Showtime s where s.id = :id")
    Optional<Showtime> findDetailedById(@Param("id") Long id);

    @EntityGraph(attributePaths = {"movie", "theater", "screen", "screen.theater"})
    List<Showtime> findByMovieIdAndStatusOrderByDateAscTimeAsc(Long movieId, String status);

    @EntityGraph(attributePaths = {"movie", "theater", "screen", "screen.theater"})
    List<Showtime> findByMovieIdAndDateAndStatusOrderByTimeAsc(Long movieId, LocalDate date, String status);

    Optional<Showtime> findFirstByMovieIdAndScreenIdAndTimeOrderByIdAsc(Long movieId, Long screenId, LocalTime time);

    long countByMovieId(Long movieId);

    @Query("""
        select count(s) from Showtime s
        where s.movie.id = :movieId
          and (s.status is null or s.status <> 'deleted')
    """)
    long countVisibleByMovieId(@Param("movieId") Long movieId);

    long countByScreenId(Long screenId);

    long countByTheaterId(Long theaterId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from Showtime s join fetch s.screen sc join fetch s.movie left join fetch s.theater left join fetch sc.theater where s.id = :id")
    Optional<Showtime> findForBooking(@Param("id") Long id);

    @Query("""
        select count(s) > 0 from Showtime s
        where s.screen.id = :roomId
          and (:excludeId is null or s.id <> :excludeId)
          and s.startTime < :newRealEndTime
          and s.realEndTime > :newStartTime
          and (s.status is null or s.status <> 'deleted')
    """)
    boolean hasRoomConflict(
        @Param("roomId") Long roomId,
        @Param("excludeId") Long excludeId,
        @Param("newStartTime") LocalDateTime newStartTime,
        @Param("newRealEndTime") LocalDateTime newRealEndTime
    );

    @Query("""
        select distinct s from Showtime s
        join fetch s.movie m
        left join fetch s.theater t
        join fetch s.screen sc
        left join fetch sc.theater
        where (:query is null
               or lower(m.title) like lower(concat('%', :query, '%'))
               or lower(sc.name) like lower(concat('%', :query, '%'))
               or lower(t.name) like lower(concat('%', :query, '%')))
          and (:movieId is null or m.id = :movieId)
          and (:theaterId is null or t.id = :theaterId)
          and (:status is null or s.status = :status)
          and (:date is null or s.date = :date)
          and (s.status is null or s.status <> 'deleted')
        order by s.date desc, s.time desc
    """)
    List<Showtime> searchAdmin(
        @Param("query") String query,
        @Param("movieId") Long movieId,
        @Param("theaterId") Long theaterId,
        @Param("status") String status,
        @Param("date") LocalDate date
    );
}
