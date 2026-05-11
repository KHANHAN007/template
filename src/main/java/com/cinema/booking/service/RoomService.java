package com.cinema.booking.service;

import com.cinema.booking.domain.Screen;
import com.cinema.booking.dto.request.RoomRequest;
import com.cinema.booking.repository.ScreenRepository;
import com.cinema.booking.repository.ShowtimeRepository;
import com.cinema.booking.repository.TheaterRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class RoomService {

    private final ScreenRepository screenRepository;
    private final TheaterRepository theaterRepository;
    private final ShowtimeRepository showtimeRepository;
    private final TextFormatService textFormatService;

    public RoomService(ScreenRepository screenRepository, TheaterRepository theaterRepository, ShowtimeRepository showtimeRepository, TextFormatService textFormatService) {
        this.screenRepository = screenRepository;
        this.theaterRepository = theaterRepository;
        this.showtimeRepository = showtimeRepository;
        this.textFormatService = textFormatService;
    }

    public List<Screen> findAll() {
        return screenRepository.findAll();
    }

    public Screen get(Long id) {
        return screenRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy phòng"));
    }

    @Transactional
    public Screen save(RoomRequest request) {
        String name = textFormatService.compactName(request.getName());
        boolean duplicate = request.getId() == null
            ? screenRepository.existsByNameIgnoreCase(name)
            : screenRepository.existsByNameIgnoreCaseAndIdNot(name, request.getId());
        if (duplicate) {
            throw new FormValidationException("name", "Tên phòng đã tồn tại");
        }

        Screen room = request.getId() == null ? new Screen() : get(request.getId());
        var theater = theaterRepository.findById(request.getTheaterId())
            .orElseThrow(() -> new FormValidationException("theaterId", "Không tìm thấy rạp"));
        if (!"active".equalsIgnoreCase(theater.getStatus())) {
            throw new FormValidationException("theaterId", "Rạp đã ngừng hoạt động nên không thể chọn");
        }
        room.setTheater(theater);
        room.setName(name);
        room.setType(request.getType());
        room.setRows(request.getRows());
        room.setSeatsPerRow(request.getSeatsPerRow());
        room.setTotalSeats(request.getRows() * request.getSeatsPerRow());
        room.setStatus(request.getStatus());
        return screenRepository.save(room);
    }

    @Transactional
    public void delete(Long id) {
        if (showtimeRepository.countByScreenId(id) > 0) {
            throw new IllegalStateException("Không thể xóa phòng vì đang có suất chiếu liên quan");
        }
        screenRepository.deleteById(id);
    }

    public RoomRequest toRequest(Screen room) {
        RoomRequest request = new RoomRequest();
        request.setId(room.getId());
        request.setTheaterId(room.getTheater() == null ? null : room.getTheater().getId());
        request.setName(room.getName());
        request.setType(room.getType());
        request.setRows(room.getRows());
        request.setSeatsPerRow(room.getSeatsPerRow());
        request.setStatus(room.getStatus());
        return request;
    }
}
