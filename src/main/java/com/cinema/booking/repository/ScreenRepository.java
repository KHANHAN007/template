package com.cinema.booking.repository;

import com.cinema.booking.domain.Screen;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ScreenRepository extends JpaRepository<Screen, Long> {

    @Override
    @EntityGraph(attributePaths = "theater")
    List<Screen> findAll();

    @Override
    @EntityGraph(attributePaths = "theater")
    Optional<Screen> findById(Long id);

    @EntityGraph(attributePaths = "theater")
    List<Screen> findByTheaterIdOrderByName(Long theaterId);

    @EntityGraph(attributePaths = "theater")
    Optional<Screen> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    long countByTheaterId(Long theaterId);
}
