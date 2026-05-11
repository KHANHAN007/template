package com.cinema.booking.repository;

import com.cinema.booking.domain.Movie;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MovieRepository extends JpaRepository<Movie, Long> {

    @Override
    @EntityGraph(attributePaths = "genres")
    List<Movie> findAll();

    @EntityGraph(attributePaths = "genres")
    List<Movie> findByStatusOrderByReleaseDateDesc(String status);

    @EntityGraph(attributePaths = {"genres", "castMembers"})
    @Query("select m from Movie m where m.id = :id")
    Optional<Movie> findDetailedById(@Param("id") Long id);

    Optional<Movie> findByTitleIgnoreCase(String title);

    @EntityGraph(attributePaths = "genres")
    @Query("""
        select distinct m from Movie m
        left join m.genres g
        where (:status is null or m.status = :status)
          and (:genreId is null or g.id = :genreId)
          and (
            :query is null
            or lower(m.title) like lower(concat('%', :query, '%'))
            or lower(m.englishTitle) like lower(concat('%', :query, '%'))
          )
        order by m.releaseDate desc
    """)
    List<Movie> search(@Param("status") String status, @Param("genreId") Long genreId, @Param("query") String query);

    long countByStatus(String status);

    @Query("select count(m) from Movie m join m.genres g where g.id = :genreId")
    long countByGenreId(@Param("genreId") Long genreId);

}
