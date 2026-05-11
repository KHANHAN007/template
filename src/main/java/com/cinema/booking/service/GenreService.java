package com.cinema.booking.service;

import com.cinema.booking.domain.Genre;
import com.cinema.booking.dto.request.GenreRequest;
import com.cinema.booking.repository.GenreRepository;
import com.cinema.booking.repository.MovieRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class GenreService {

    private final GenreRepository genreRepository;
    private final MovieRepository movieRepository;
    private final TextFormatService textFormatService;

    public GenreService(GenreRepository genreRepository, MovieRepository movieRepository, TextFormatService textFormatService) {
        this.genreRepository = genreRepository;
        this.movieRepository = movieRepository;
        this.textFormatService = textFormatService;
    }

    public List<Genre> findAll() {
        return genreRepository.findAll();
    }

    public Genre get(Long id) {
        return genreRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy thể loại"));
    }

    @Transactional
    public Genre save(GenreRequest request) {
        String name = textFormatService.compactName(request.getName());
        boolean duplicate = request.getId() == null
            ? genreRepository.existsByNameIgnoreCase(name)
            : genreRepository.existsByNameIgnoreCaseAndIdNot(name, request.getId());
        if (duplicate) {
            throw new FormValidationException("name", "Tên thể loại đã tồn tại");
        }

        Genre genre = request.getId() == null ? new Genre() : get(request.getId());
        genre.setName(name);
        genre.setSlug(textFormatService.slug(name, "genre"));
        genre.setDescription(request.getDescription());
        return genreRepository.save(genre);
    }

    @Transactional
    public void delete(Long id) {
        if (movieRepository.countByGenreId(id) > 0) {
            throw new IllegalStateException("Không thể xóa thể loại vì đang được phim sử dụng");
        }
        genreRepository.deleteById(id);
    }

    public GenreRequest toRequest(Genre genre) {
        GenreRequest request = new GenreRequest();
        request.setId(genre.getId());
        request.setName(genre.getName());
        request.setDescription(genre.getDescription());
        return request;
    }

}
