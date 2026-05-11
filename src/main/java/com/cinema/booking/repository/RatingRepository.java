package com.cinema.booking.repository;

import com.cinema.booking.domain.Rating;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RatingRepository extends JpaRepository<Rating, Long> {

    boolean existsByMovieIdAndUserId(Long movieId, Long userId);
}
