package com.cinema.booking.service;

import com.cinema.booking.domain.Screen;
import com.cinema.booking.domain.Seat;
import com.cinema.booking.domain.Showtime;
import com.cinema.booking.dto.SeatView;
import com.cinema.booking.dto.ShowtimeForm;
import com.cinema.booking.repository.BookingSeatRepository;
import com.cinema.booking.repository.BookingRepository;
import com.cinema.booking.repository.MovieRepository;
import com.cinema.booking.repository.ScreenRepository;
import com.cinema.booking.repository.SeatRepository;
import com.cinema.booking.repository.ShowtimeRepository;
import com.cinema.booking.repository.TheaterRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ShowtimeService {

    private static final List<String> ROWS = List.of("A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O");

    private final ShowtimeRepository showtimeRepository;
    private final MovieRepository movieRepository;
    private final TheaterRepository theaterRepository;
    private final ScreenRepository screenRepository;
    private final SeatRepository seatRepository;
    private final BookingSeatRepository bookingSeatRepository;
    private final BookingRepository bookingRepository;
    private final MovieService movieService;

    public ShowtimeService(
        ShowtimeRepository showtimeRepository,
        MovieRepository movieRepository,
        TheaterRepository theaterRepository,
        ScreenRepository screenRepository,
        SeatRepository seatRepository,
        BookingSeatRepository bookingSeatRepository,
        BookingRepository bookingRepository,
        MovieService movieService
    ) {
        this.showtimeRepository = showtimeRepository;
        this.movieRepository = movieRepository;
        this.theaterRepository = theaterRepository;
        this.screenRepository = screenRepository;
        this.seatRepository = seatRepository;
        this.bookingSeatRepository = bookingSeatRepository;
        this.bookingRepository = bookingRepository;
        this.movieService = movieService;
    }

    public List<Showtime> findAll() {
        return showtimeRepository.findAll().stream()
            .filter(showtime -> !"deleted".equalsIgnoreCase(showtime.getStatus()))
            .toList();
    }

    public List<Showtime> searchAdmin(String query, Long movieId, Long theaterId, String status, LocalDate date) {
        return showtimeRepository.searchAdmin(textOrNull(query), movieId, theaterId, textOrNull(status), date);
    }

    public Showtime get(Long id) {
        return showtimeRepository.findDetailedById(id)
            .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy suất chiếu"));
    }

    public List<Showtime> findByMovie(Long movieId) {
        return showtimeRepository.findByMovieIdAndStatusOrderByDateAscTimeAsc(movieId, "active");
    }

    public List<Showtime> findByMovieAndDate(Long movieId, LocalDate date) {
        return showtimeRepository.findByMovieIdAndDateAndStatusOrderByTimeAsc(movieId, date, "active");
    }

    @Transactional
    public List<SeatView> buildSeatMap(Showtime showtime) {
        ensureSeats(showtime);
        return seatRepository.findByShowtimeIdOrderByRowLabelAscSeatNumberAsc(showtime.getId()).stream()
            .map(seat -> new SeatView(
                seat.getSeatCode(),
                seat.getRowLabel(),
                seat.getSeatNumber(),
                seat.getType().toLowerCase(),
                Seat.BOOKED.equals(seat.getStatus()) ? "booked" : "available",
                seat.getPrice()
            ))
            .toList();
    }

    public BigDecimal priceForSeat(Showtime showtime, String seatId) {
        int number = extractSeatNumber(seatId);
        String type = number >= resolveSeatsPerRow(showtime.getScreen()) - 2 ? "vip" : "standard";
        return priceForType(showtime.getPrice(), type);
    }

    @Transactional
    public Showtime save(ShowtimeForm form) {
        Showtime showtime = form.getId() == null
            ? new Showtime()
            : showtimeRepository.findById(form.getId()).orElseThrow(() -> new EntityNotFoundException("Không tìm thấy suất chiếu"));
        Long previousScreenId = showtime.getScreen() == null ? null : showtime.getScreen().getId();

        Screen screen = screenRepository.findById(form.getScreenId())
            .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy phòng chiếu"));
        var theater = theaterRepository.findById(form.getTheaterId())
            .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy rạp"));
        if (!"active".equalsIgnoreCase(theater.getStatus())) {
            throw new FormValidationException("theaterId", "Rạp đã ngừng hoạt động nên không thể tạo suất chiếu");
        }
        if (!"active".equalsIgnoreCase(screen.getStatus())) {
            throw new FormValidationException("screenId", "Phòng chiếu đã ngừng hoạt động nên không thể tạo suất chiếu");
        }
        if (screen.getTheater() == null) {
            screen.setTheater(theater);
            screenRepository.save(screen);
        } else if (!screen.getTheater().getId().equals(theater.getId())) {
            throw new FormValidationException("screenId", "Phòng chiếu không thuộc rạp đã chọn");
        }
        var movie = movieRepository.findById(form.getMovieId()).orElseThrow(() -> new EntityNotFoundException("Không tìm thấy phim"));
        if (MovieService.STATUS_ENDED.equals(movie.getStatus())) {
            throw new FormValidationException("movieId", "Phim đã ngừng chiếu nên không thể tạo suất chiếu");
        }
        LocalDateTime startTime = resolveStartTime(form);
        if (!startTime.isAfter(LocalDateTime.now())) {
            throw new FormValidationException("date", "Thời gian bắt đầu phải ở tương lai");
        }
        if (movie.getDuration() == null || movie.getDuration() < 1) {
            throw new FormValidationException("movieId", "Phim chưa có thời lượng hợp lệ");
        }
        int cleaningTimeMinutes = form.getCleaningTimeMinutes() == null ? 0 : form.getCleaningTimeMinutes();
        LocalDateTime endTime = startTime.plusMinutes(movie.getDuration());
        LocalDateTime realEndTime = endTime.plusMinutes(cleaningTimeMinutes);
        if (showtimeRepository.hasRoomConflict(screen.getId(), form.getId(), startTime, realEndTime)) {
            throw new FormValidationException("time", "Phòng đã có suất chiếu trùng thời gian");
        }
        boolean screenChanged = previousScreenId != null && !previousScreenId.equals(screen.getId());
        long bookingCount = showtime.getId() == null ? 0 : bookingRepository.countByShowtimeId(showtime.getId());
        if (screenChanged && bookingCount > 0) {
            throw new FormValidationException("screenId", "Không thể đổi phòng của suất chiếu đã có vé đặt");
        }

        showtime.setMovie(movie);
        showtime.setTheater(theater);
        showtime.setScreen(screen);
        showtime.setDate(form.getDate());
        showtime.setTime(form.getTime());
        showtime.setStartTime(startTime);
        showtime.setEndTime(endTime);
        showtime.setRealEndTime(realEndTime);
        showtime.setCleaningTimeMinutes(cleaningTimeMinutes);
        showtime.setFormat(form.getFormat());
        showtime.setLanguage(form.getLanguage());
        showtime.setPrice(form.getPrice());
        showtime.setTotalSeats(form.getTotalSeats() == null ? screen.getTotalSeats() : form.getTotalSeats());
        showtime.setAvailableSeats(form.getAvailableSeats() == null ? showtime.getTotalSeats() : form.getAvailableSeats());
        showtime.setStatus(form.getStatus());
        Showtime saved = showtimeRepository.save(showtime);
        if (bookingCount == 0) {
            seatRepository.deleteByShowtimeId(saved.getId());
            ensureSeats(saved);
        } else {
            ensureSeats(saved);
            updateAvailableSeatPrices(saved);
        }
        movieService.syncStatusAfterShowtimeChange(movie.getId());
        return saved;
    }

    @Transactional
    public void delete(Long id) {
        Showtime showtime = showtimeRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy suất chiếu"));
        Long movieId = showtime.getMovie() == null ? null : showtime.getMovie().getId();
        if (bookingRepository.countByShowtimeId(id) > 0) {
            throw new IllegalStateException("Không thể xóa suất chiếu vì đã có vé được đặt");
        }
        bookingSeatRepository.deleteByShowtimeId(id);
        seatRepository.deleteByShowtimeId(id);
        showtimeRepository.deleteById(id);
        movieService.syncStatusAfterShowtimeChange(movieId);
    }

    public ShowtimeForm toForm(Showtime showtime) {
        ShowtimeForm form = new ShowtimeForm();
        form.setId(showtime.getId());
        form.setMovieId(showtime.getMovie().getId());
        form.setTheaterId(showtime.getTheater() == null ? null : showtime.getTheater().getId());
        form.setScreenId(showtime.getScreen().getId());
        form.setDate(showtime.getDate());
        form.setTime(showtime.getTime());
        form.setFormat(showtime.getFormat());
        form.setLanguage(showtime.getLanguage());
        form.setPrice(showtime.getPrice());
        form.setCleaningTimeMinutes(showtime.getCleaningTimeMinutes());
        form.setTotalSeats(showtime.getTotalSeats());
        form.setAvailableSeats(showtime.getAvailableSeats());
        form.setStatus(showtime.getStatus());
        return form;
    }

    public void ensureSeats(Showtime showtime) {
        if (seatRepository.countByShowtimeId(showtime.getId()) > 0) {
            return;
        }
        Screen screen = showtime.getScreen();
        int rows = Math.min(resolveRows(screen), ROWS.size());
        int seatsPerRow = resolveSeatsPerRow(screen);
        List<Seat> seats = new ArrayList<>();
        for (int i = 0; i < rows; i++) {
            String row = ROWS.get(i);
            for (int number = 1; number <= seatsPerRow; number++) {
                String type = number >= seatsPerRow - 2 ? "VIP" : "STANDARD";
                Seat seat = new Seat();
                seat.setShowtime(showtime);
                seat.setSeatCode(row + number);
                seat.setRowLabel(row);
                seat.setSeatNumber(number);
                seat.setType(type);
                seat.setPrice(priceForType(showtime.getPrice(), type.toLowerCase()));
                seat.setStatus(Seat.AVAILABLE);
                seats.add(seat);
            }
        }
        seatRepository.saveAll(seats);
    }

    public long countAvailableSeats(Long showtimeId) {
        return seatRepository.countByShowtimeIdAndStatus(showtimeId, Seat.AVAILABLE);
    }

    private BigDecimal priceForType(BigDecimal basePrice, String type) {
        BigDecimal base = basePrice == null ? BigDecimal.valueOf(80000) : basePrice;
        if ("vip".equals(type)) {
            return base.multiply(BigDecimal.valueOf(1.5)).setScale(0, RoundingMode.HALF_UP);
        }
        return base;
    }

    private void updateAvailableSeatPrices(Showtime showtime) {
        List<Seat> seats = seatRepository.findByShowtimeIdOrderByRowLabelAscSeatNumberAsc(showtime.getId()).stream()
            .filter(seat -> Seat.AVAILABLE.equals(seat.getStatus()))
            .peek(seat -> seat.setPrice(priceForType(showtime.getPrice(), seat.getType().toLowerCase())))
            .toList();
        seatRepository.saveAll(seats);
    }

    private LocalDateTime resolveStartTime(ShowtimeForm form) {
        if (form.getDate() == null || form.getTime() == null) {
            throw new FormValidationException("date", "Vui lòng chọn ngày và giờ chiếu");
        }
        return LocalDateTime.of(form.getDate(), form.getTime());
    }

    private int resolveRows(Screen screen) {
        if (screen.getRows() != null && screen.getRows() > 0) {
            return screen.getRows();
        }
        int total = screen.getTotalSeats() == null || screen.getTotalSeats() < 1 ? 100 : screen.getTotalSeats();
        return (int) Math.ceil(total / 10.0);
    }

    private int resolveSeatsPerRow(Screen screen) {
        return screen.getSeatsPerRow() == null || screen.getSeatsPerRow() < 1 ? 10 : screen.getSeatsPerRow();
    }

    private int extractSeatNumber(String seatId) {
        String digits = seatId.replaceAll("\\D", "");
        return digits.isBlank() ? 0 : Integer.parseInt(digits);
    }

    private String textOrNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
