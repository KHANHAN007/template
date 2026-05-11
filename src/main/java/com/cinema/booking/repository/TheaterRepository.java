package com.cinema.booking.repository;

import com.cinema.booking.domain.Theater;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TheaterRepository extends JpaRepository<Theater, Long> {

    @Override
    @EntityGraph(attributePaths = "facilities")
    List<Theater> findAll();

    @Override
    @EntityGraph(attributePaths = "facilities")
    Optional<Theater> findById(Long id);

    @EntityGraph(attributePaths = "facilities")
    List<Theater> findByCityAndStatusOrderByName(String city, String status);

    Optional<Theater> findByNameIgnoreCase(String name);

}
