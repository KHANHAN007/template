package com.cinema.booking.repository;

import com.cinema.booking.domain.Banner;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BannerRepository extends JpaRepository<Banner, Long> {

    @EntityGraph(attributePaths = "movie")
    List<Banner> findByStatusOrderByDisplayOrderAsc(String status);

    List<Banner> findAllByOrderByDisplayOrderAscIdAsc();

    @Override
    @EntityGraph(attributePaths = "movie")
    List<Banner> findAll();

    long countByMovieId(Long movieId);
}
