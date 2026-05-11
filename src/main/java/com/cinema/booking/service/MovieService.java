package com.cinema.booking.service;

import com.cinema.booking.domain.Genre;
import com.cinema.booking.domain.Movie;
import com.cinema.booking.dto.MovieForm;
import com.cinema.booking.repository.BannerRepository;
import com.cinema.booking.repository.BookingRepository;
import com.cinema.booking.repository.GenreRepository;
import com.cinema.booking.repository.MovieRepository;
import com.cinema.booking.repository.ShowtimeRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class MovieService {

    public static final String STATUS_NOW_SHOWING = "now-showing";
    public static final String STATUS_COMING_SOON = "coming-soon";
    public static final String STATUS_ENDED = "ended";

    private final MovieRepository movieRepository;
    private final GenreRepository genreRepository;
    private final ShowtimeRepository showtimeRepository;
    private final BannerRepository bannerRepository;
    private final BookingRepository bookingRepository;
    private final TextFormatService textFormatService;
    private final MediaStorageService mediaStorageService;

    public MovieService(
        MovieRepository movieRepository,
        GenreRepository genreRepository,
        ShowtimeRepository showtimeRepository,
        BannerRepository bannerRepository,
        BookingRepository bookingRepository,
        TextFormatService textFormatService,
        MediaStorageService mediaStorageService
    ) {
        this.movieRepository = movieRepository;
        this.genreRepository = genreRepository;
        this.showtimeRepository = showtimeRepository;
        this.bannerRepository = bannerRepository;
        this.bookingRepository = bookingRepository;
        this.textFormatService = textFormatService;
        this.mediaStorageService = mediaStorageService;
    }

    public List<Movie> findHomeMovies(String status, int limit) {
        String clientStatus = normalizeClientStatus(status);
        return movieRepository.search(null, null, null).stream()
            .filter(movie -> clientStatus.equals(movie.getStatus()))
            .distinct()
            .limit(limit)
            .toList();
    }

    public List<Movie> search(String status, Long genreId, String query) {
        return movieRepository.search(status, genreId, textFormatService.compactOrNull(query)).stream().distinct().toList();
    }

    public List<Movie> searchClient(String status, Long genreId, String query) {
        String clientStatus = normalizeClientStatus(status);
        return movieRepository.search(null, genreId, textFormatService.compactOrNull(query)).stream()
            .filter(movie -> clientStatus.equals(movie.getStatus()))
            .distinct()
            .toList();
    }

    public String normalizeClientStatus(String status) {
        return STATUS_COMING_SOON.equals(status) ? STATUS_COMING_SOON : STATUS_NOW_SHOWING;
    }

    public List<Movie> findAll() {
        return movieRepository.findAll().stream().distinct().toList();
    }

    public List<Movie> findShowtimeSelectableMovies(Long selectedMovieId) {
        return findAll().stream()
            .filter(movie -> selectedMovieId != null && selectedMovieId.equals(movie.getId()) || !STATUS_ENDED.equals(movie.getStatus()))
            .toList();
    }

    public List<Movie> findBannerSelectableMovies() {
        return findAll().stream()
            .filter(movie -> STATUS_NOW_SHOWING.equals(movie.getStatus()))
            .toList();
    }

    public boolean hasVisibleShowtimes(Long movieId) {
        return movieId != null && showtimeRepository.countVisibleByMovieId(movieId) > 0;
    }

    public boolean hasBanners(Long movieId) {
        return movieId != null && bannerRepository.countByMovieId(movieId) > 0;
    }

    @Transactional
    public void syncAllStatuses() {
        movieRepository.findAll().forEach(movie -> movie.setStatus(resolveStatus(movie, movie.getStatus())));
    }

    public Movie getMovie(Long id) {
        return movieRepository.findDetailedById(id)
            .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy phim"));
    }

    @Transactional
    public Movie save(MovieForm form) {
        Movie movie = form.getId() == null
            ? new Movie()
            : movieRepository.findById(form.getId()).orElseThrow(() -> new EntityNotFoundException("Không tìm thấy phim"));

        movie.setTitle(textFormatService.compactName(form.getTitle()));
        movie.setEnglishTitle(textFormatService.compactOrNull(form.getEnglishTitle()));
        movie.setDescription(form.getDescription());
        movie.setDirector(textFormatService.compactOrNull(form.getDirector()));
        movie.setCastMembers(new ArrayList<>(textFormatService.commaList(form.getCastText())));
        movie.setGenres(loadGenres(form.getGenreIds()));
        movie.setDuration(form.getDuration());
        movie.setReleaseDate(form.getReleaseDate());
        movie.setRating(form.getRating());
        movie.setLanguage(form.getLanguage());
        String posterUrl = mediaStorageService.storeMovieImage(form.getPosterFile(), "poster");
        String bannerUrl = mediaStorageService.storeMovieImage(form.getBannerFile(), "banner");
        movie.setPosterUrl(resolveMediaUrl(posterUrl, form.getPosterUrl(), movie.getPosterUrl(), "posterUrl", "Vui lòng chọn file poster"));
        movie.setBannerUrl(resolveMediaUrl(bannerUrl, form.getBannerUrl(), movie.getBannerUrl(), null, null));
        movie.setTrailerUrl(form.getTrailerUrl());
        String existingStatus = movie.getStatus();
        boolean hasBanners = hasBanners(movie.getId());
        if (hasBanners && form.getStatus() != null && existingStatus != null && !existingStatus.equals(form.getStatus())) {
            throw new FormValidationException("status", "Không thể chuyển trạng thái vì phim đang được dùng trong banner");
        }
        movie.setStatus(hasBanners ? existingStatus : resolveStatus(movie, form.getStatus()));
        if (movie.getViews() == null) {
            movie.setViews(0);
        }
        return movieRepository.save(movie);
    }

    @Transactional
    public void syncStatusAfterShowtimeChange(Long movieId) {
        if (movieId == null) {
            return;
        }
        Movie movie = movieRepository.findById(movieId)
            .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy phim"));
        if (hasVisibleShowtimes(movieId)) {
            movie.setStatus(STATUS_NOW_SHOWING);
        } else if (STATUS_NOW_SHOWING.equals(movie.getStatus())) {
            movie.setStatus(STATUS_COMING_SOON);
        }
        movieRepository.save(movie);
    }

    @Transactional
    public void delete(Long id) {
        long showtimes = showtimeRepository.countByMovieId(id);
        long banners = bannerRepository.countByMovieId(id);
        long bookings = bookingRepository.countByMovieId(id);
        if (bookings > 0) {
            throw new IllegalStateException("Không thể xóa phim vì phim đang có booking liên quan");
        }
        if (showtimes > 0) {
            throw new IllegalStateException("Không thể xóa phim vì phim đang có suất chiếu liên quan");
        }
        if (banners > 0) {
            throw new IllegalStateException("Không thể xóa phim vì phim đang được dùng trong banner");
        }
        movieRepository.deleteById(id);
    }

    public MovieForm toForm(Movie movie) {
        MovieForm form = new MovieForm();
        form.setId(movie.getId());
        form.setTitle(movie.getTitle());
        form.setEnglishTitle(movie.getEnglishTitle());
        form.setDescription(movie.getDescription());
        form.setDirector(movie.getDirector());
        form.setCastText(movie.getCastText());
        form.setGenreIds(movie.getGenres().stream().map(Genre::getId).toList());
        form.setDuration(movie.getDuration());
        form.setReleaseDate(movie.getReleaseDate());
        form.setRating(movie.getRating());
        form.setLanguage(movie.getLanguage());
        form.setPosterUrl(movie.getPosterUrl());
        form.setBannerUrl(movie.getBannerUrl());
        form.setTrailerUrl(movie.getTrailerUrl());
        form.setStatus(resolveStatus(movie, movie.getStatus()));
        return form;
    }

    private Set<Genre> loadGenres(List<Long> genreIds) {
        if (genreIds == null || genreIds.isEmpty()) {
            throw new FormValidationException("genreIds", "Vui lòng chọn thể loại");
        }
        Set<Genre> genres = new LinkedHashSet<>(genreRepository.findAllById(genreIds));
        if (genres.size() != genreIds.size()) {
            throw new FormValidationException("genreIds", "Thể loại không hợp lệ");
        }
        return genres;
    }

    private String resolveStatus(Movie movie, String requestedStatus) {
        if (movie.getId() != null && hasVisibleShowtimes(movie.getId())) {
            return STATUS_NOW_SHOWING;
        }
        return STATUS_ENDED.equals(requestedStatus) ? STATUS_ENDED : STATUS_COMING_SOON;
    }

    private String resolveMediaUrl(String uploadedUrl, String formUrl, String existingUrl, String field, String message) {
        if (uploadedUrl != null) {
            return uploadedUrl;
        }
        String compactUrl = textFormatService.compactOrNull(formUrl);
        if (compactUrl != null) {
            return compactUrl;
        }
        if (existingUrl != null && !existingUrl.isBlank()) {
            return existingUrl;
        }
        if (field != null) {
            throw new FormValidationException(field, message);
        }
        return null;
    }
}
