package com.cinema.booking.service;

import com.cinema.booking.domain.Theater;
import com.cinema.booking.dto.TheaterForm;
import com.cinema.booking.repository.ScreenRepository;
import com.cinema.booking.repository.ShowtimeRepository;
import com.cinema.booking.repository.TheaterRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class TheaterService {

    private final TheaterRepository theaterRepository;
    private final ScreenRepository screenRepository;
    private final ShowtimeRepository showtimeRepository;

    public TheaterService(TheaterRepository theaterRepository, ScreenRepository screenRepository, ShowtimeRepository showtimeRepository) {
        this.theaterRepository = theaterRepository;
        this.screenRepository = screenRepository;
        this.showtimeRepository = showtimeRepository;
    }

    public List<Theater> findAll() {
        return theaterRepository.findAll().stream().distinct().toList();
    }

    public List<Theater> findActiveByCity(String city) {
        return theaterRepository.findByCityAndStatusOrderByName(city, "active");
    }

    public Theater get(Long id) {
        return theaterRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy rạp"));
    }

    @Transactional
    public Theater save(TheaterForm form) {
        Theater theater = form.getId() == null
            ? new Theater()
            : theaterRepository.findById(form.getId()).orElseThrow(() -> new EntityNotFoundException("Không tìm thấy rạp"));

        theater.setName(form.getName());
        theater.setAddress(form.getAddress());
        theater.setCity(form.getCity());
        theater.setPhone(form.getPhone());
        theater.setFacilities(form.getFacilities());
        theater.setStatus(form.getStatus());
        return theaterRepository.save(theater);
    }

    @Transactional
    public void delete(Long id) {
        if (screenRepository.countByTheaterId(id) > 0 || showtimeRepository.countByTheaterId(id) > 0) {
            throw new IllegalStateException("Không thể xóa rạp vì đang có phòng hoặc suất chiếu liên quan");
        }
        theaterRepository.deleteById(id);
    }

    public TheaterForm toForm(Theater theater) {
        TheaterForm form = new TheaterForm();
        form.setId(theater.getId());
        form.setName(theater.getName());
        form.setAddress(theater.getAddress());
        form.setCity(theater.getCity());
        form.setPhone(theater.getPhone());
        form.setFacilities(theater.getFacilities());
        form.setStatus(theater.getStatus());
        return form;
    }
}
