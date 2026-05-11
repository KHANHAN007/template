package com.cinema.booking.service;

import com.cinema.booking.domain.Banner;
import com.cinema.booking.domain.Genre;
import com.cinema.booking.domain.Movie;
import com.cinema.booking.domain.Showtime;
import com.cinema.booking.domain.Theater;
import com.cinema.booking.repository.GenreRepository;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class ClientCatalogService {

    private final MovieService movieService;
    private final TheaterService theaterService;
    private final ShowtimeService showtimeService;
    private final ContentService contentService;
    private final GenreRepository genreRepository;

    public ClientCatalogService(
        MovieService movieService,
        TheaterService theaterService,
        ShowtimeService showtimeService,
        ContentService contentService,
        GenreRepository genreRepository
    ) {
        this.movieService = movieService;
        this.theaterService = theaterService;
        this.showtimeService = showtimeService;
        this.contentService = contentService;
        this.genreRepository = genreRepository;
    }

    public HomeCatalog homeCatalog() {
        return new HomeCatalog(
            contentService.activeBanners(),
            movieService.findHomeMovies("now-showing", 12),
            movieService.findHomeMovies("coming-soon", 12)
        );
    }

    public MovieSearchPage movieSearch(String status, Long genreId, String query) {
        return new MovieSearchPage(
            movieService.search(status, genreId, query),
            genreRepository.findAll(),
            status,
            genreId,
            query,
            LocalDate.now()
        );
    }

    public MovieSchedulePage movieSchedule(Long movieId, LocalDate requestedDate) {
        Movie movie = movieService.getMovie(movieId);
        List<Showtime> schedule = showtimeService.findByMovie(movieId);
        List<LocalDate> availableDates = schedule.stream()
            .map(Showtime::getDate)
            .distinct()
            .sorted()
            .toList();
        LocalDate selectedDate = requestedDate != null
            ? requestedDate
            : availableDates.stream().findFirst().orElse(LocalDate.now());
        List<Showtime> selectedShowtimes = schedule.stream()
            .filter(showtime -> selectedDate.equals(showtime.getDate()))
            .sorted(Comparator.comparing(Showtime::getTime))
            .toList();
        Map<String, List<Showtime>> groupedShowtimes = selectedShowtimes.stream()
            .collect(Collectors.groupingBy(this::theaterName, java.util.LinkedHashMap::new, Collectors.toList()));
        String heroImage = movie.getBannerUrl() == null || movie.getBannerUrl().isBlank()
            ? movie.getPosterUrl()
            : movie.getBannerUrl();
        String defaultFormat = selectedShowtimes.stream()
            .findFirst()
            .map(Showtime::getFormat)
            .orElse("2D");
        return new MovieSchedulePage(movie, heroImage, defaultFormat, availableDates, selectedDate, selectedShowtimes, groupedShowtimes);
    }

    public CinemaDirectory cinemas(String query) {
        List<Theater> theaters = theaterService.findAll();
        if (query == null || query.isBlank()) {
            return new CinemaDirectory(theaters, query);
        }
        String keyword = query.toLowerCase();
        List<Theater> filtered = theaters.stream()
            .filter(theater -> contains(theater.getName(), keyword)
                || contains(theater.getAddress(), keyword)
                || contains(theater.getCity(), keyword))
            .toList();
        return new CinemaDirectory(filtered, query);
    }

    private String theaterName(Showtime showtime) {
        return showtime.getTheater() == null ? "Chưa gán rạp" : showtime.getTheater().getName();
    }

    private boolean contains(String value, String keyword) {
        return value != null && value.toLowerCase().contains(keyword);
    }

    public record HomeCatalog(List<Banner> banners, List<Movie> nowShowingMovies, List<Movie> comingSoonMovies) {
    }

    public record MovieSearchPage(
        List<Movie> movies,
        List<Genre> genres,
        String activeStatus,
        Long selectedGenre,
        String search,
        LocalDate today
    ) {
    }

    public record MovieSchedulePage(
        Movie movie,
        String movieHeroImage,
        String movieDefaultFormat,
        List<LocalDate> availableDates,
        LocalDate selectedDate,
        List<Showtime> showtimes,
        Map<String, List<Showtime>> showtimesByTheater
    ) {
    }

    public record CinemaDirectory(List<Theater> cinemas, String search) {
    }
}
