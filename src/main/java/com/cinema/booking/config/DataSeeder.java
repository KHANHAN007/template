package com.cinema.booking.config;

import com.cinema.booking.domain.AppUser;
import com.cinema.booking.domain.Banner;
import com.cinema.booking.domain.Booking;
import com.cinema.booking.domain.BookingSeat;
import com.cinema.booking.domain.Genre;
import com.cinema.booking.domain.Movie;
import com.cinema.booking.domain.Payment;
import com.cinema.booking.domain.Rating;
import com.cinema.booking.domain.Screen;
import com.cinema.booking.domain.Seat;
import com.cinema.booking.domain.Showtime;
import com.cinema.booking.domain.Theater;
import com.cinema.booking.repository.BannerRepository;
import com.cinema.booking.repository.BookingRepository;
import com.cinema.booking.repository.BookingSeatRepository;
import com.cinema.booking.repository.GenreRepository;
import com.cinema.booking.repository.MovieRepository;
import com.cinema.booking.repository.PaymentRepository;
import com.cinema.booking.repository.RatingRepository;
import com.cinema.booking.repository.ScreenRepository;
import com.cinema.booking.repository.SeatRepository;
import com.cinema.booking.repository.ShowtimeRepository;
import com.cinema.booking.repository.TheaterRepository;
import com.cinema.booking.repository.UserRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.Normalizer;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final List<String> ROWS = List.of("A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L");

    private final GenreRepository genreRepository;
    private final MovieRepository movieRepository;
    private final ScreenRepository screenRepository;
    private final TheaterRepository theaterRepository;
    private final ShowtimeRepository showtimeRepository;
    private final UserRepository userRepository;
    private final SeatRepository seatRepository;
    private final BookingRepository bookingRepository;
    private final BookingSeatRepository bookingSeatRepository;
    private final PaymentRepository paymentRepository;
    private final BannerRepository bannerRepository;
    private final RatingRepository ratingRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
        GenreRepository genreRepository,
        MovieRepository movieRepository,
        ScreenRepository screenRepository,
        TheaterRepository theaterRepository,
        ShowtimeRepository showtimeRepository,
        UserRepository userRepository,
        SeatRepository seatRepository,
        BookingRepository bookingRepository,
        BookingSeatRepository bookingSeatRepository,
        PaymentRepository paymentRepository,
        BannerRepository bannerRepository,
        RatingRepository ratingRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.genreRepository = genreRepository;
        this.movieRepository = movieRepository;
        this.screenRepository = screenRepository;
        this.theaterRepository = theaterRepository;
        this.showtimeRepository = showtimeRepository;
        this.userRepository = userRepository;
        this.seatRepository = seatRepository;
        this.bookingRepository = bookingRepository;
        this.bookingSeatRepository = bookingSeatRepository;
        this.paymentRepository = paymentRepository;
        this.bannerRepository = bannerRepository;
        this.ratingRepository = ratingRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        normalizeUsers();
        normalizeMovies();

        ensureUser("admin", "admin@cinema.com", "admin123", "Admin User", "ROLE_ADMIN", "gold", 500);
        AppUser staff = ensureUser("staff", "staff@cinema.com", "staff12345", "Cinema Staff", "ROLE_STAFF", "silver", 150);
        ensureUser("user", "user@cinema.com", "user123456", "Regular User", "ROLE_USER", "bronze", 25);
        AppUser customer = ensureUser("customer", "customer@cinema.com", "customer123", "Demo Customer", "ROLE_CUSTOMER", "gold", 320);
        AppUser customer2 = ensureUser("minh", "minh@example.com", "customer123", "Minh Nguyen", "ROLE_CUSTOMER", "silver", 90);

        Map<String, Genre> genres = seedGenres();
        List<Theater> theaters = seedTheaters();
        List<Screen> rooms = seedRooms(theaters);
        normalizeRooms(theaters.get(0));

        List<Movie> movies = seedMovies(genres);
        normalizeShowtimes(theaters.get(0));
        List<Showtime> showtimes = seedShowtimes(movies, rooms);

        seedBanners(movies);
        seedBookings(customer, showtimes);
        seedRatings(List.of(customer, customer2, staff), movies);
        syncAllShowtimeAvailability();
    }

    private void normalizeUsers() {
        List<AppUser> users = userRepository.findAll();
        for (AppUser user : users) {
            if (user.getUsername() == null || user.getUsername().isBlank()) {
                user.setUsername(uniqueUsername(user));
            }
            if (user.getPassword() != null && !user.getPassword().startsWith("$2")) {
                user.setPassword(passwordEncoder.encode(user.getPassword()));
            }
            if ("admin".equalsIgnoreCase(user.getRole())) {
                user.setRole("ROLE_ADMIN");
            } else if ("staff".equalsIgnoreCase(user.getRole())) {
                user.setRole("ROLE_STAFF");
            } else if ("user".equalsIgnoreCase(user.getRole())) {
                user.setRole("ROLE_USER");
            } else if ("customer".equalsIgnoreCase(user.getRole())) {
                user.setRole("ROLE_CUSTOMER");
            }
            if (user.getStatus() == null || "active".equalsIgnoreCase(user.getStatus())) {
                user.setStatus("ACTIVE");
            }
            if (user.getMembershipLevel() == null || user.getMembershipLevel().isBlank()) {
                user.setMembershipLevel("bronze");
            }
            if (user.getPoints() == null) {
                user.setPoints(0);
            }
        }
        userRepository.saveAll(users);
    }

    private AppUser ensureUser(String username, String email, String rawPassword, String fullName, String role, String membership, int points) {
        AppUser user = userRepository.findByEmailIgnoreCase(email)
            .or(() -> userRepository.findByUsernameIgnoreCase(username))
            .orElseGet(AppUser::new);
        user.setUsername(resolveSeedUsername(user, username));
        user.setEmail(email);
        if (user.getPassword() == null || user.getPassword().isBlank() || !user.getPassword().startsWith("$2")) {
            user.setPassword(passwordEncoder.encode(rawPassword));
        }
        user.setFullName(fullName);
        user.setRole(role);
        user.setMembershipLevel(membership);
        user.setPoints(points);
        user.setStatus("ACTIVE");
        user.setEmailVerified(true);
        if (user.getDateOfBirth() == null) {
            user.setDateOfBirth(LocalDate.of(1995, 1, 1));
        }
        return userRepository.save(user);
    }

    private String resolveSeedUsername(AppUser user, String username) {
        return userRepository.findByUsernameIgnoreCase(username)
            .filter(existing -> user.getId() != null && !existing.getId().equals(user.getId()))
            .map(existing -> username + "-" + user.getId())
            .orElse(username);
    }

    private Map<String, Genre> seedGenres() {
        Map<String, Genre> genres = new LinkedHashMap<>();
        genres.put("Action", ensureGenre("Action", "High-energy action and adventure movies."));
        genres.put("Comedy", ensureGenre("Comedy", "Light-hearted films for all audiences."));
        genres.put("Horror", ensureGenre("Horror", "Suspenseful horror and thriller releases."));
        genres.put("Romance", ensureGenre("Romance", "Romantic stories and emotional dramas."));
        genres.put("Animation", ensureGenre("Animation", "Animated features for families."));
        genres.put("Sci-Fi", ensureGenre("Sci-Fi", "Science fiction and futuristic stories."));
        return genres;
    }

    private Genre ensureGenre(String name, String description) {
        String slug = slugify(name);
        Genre genre = genreRepository.findBySlug(slug).orElseGet(Genre::new);
        genre.setName(name);
        genre.setSlug(slug);
        genre.setDescription(description);
        return genreRepository.save(genre);
    }

    private List<Theater> seedTheaters() {
        Theater center = ensureTheater(
            "NCC Cinema Center",
            "12 Nguyen Hue, District 1",
            "Ho Chi Minh",
            "028 3822 1000",
            List.of("Dolby Atmos", "Parking", "Premium Lounge"),
            10.7731,
            106.7039
        );
        Theater west = ensureTheater(
            "NCC Cinema West Lake",
            "88 Vo Chi Cong, Tay Ho",
            "Ha Noi",
            "024 3777 2000",
            List.of("IMAX", "4DX", "Parking"),
            21.0581,
            105.8108
        );
        return List.of(center, west);
    }

    private Theater ensureTheater(String name, String address, String city, String phone, List<String> facilities, double latitude, double longitude) {
        Theater theater = theaterRepository.findByNameIgnoreCase(name).orElseGet(Theater::new);
        theater.setName(name);
        theater.setAddress(address);
        theater.setCity(city);
        theater.setPhone(phone);
        theater.setFacilities(new ArrayList<>(facilities));
        theater.setLatitude(latitude);
        theater.setLongitude(longitude);
        theater.setStatus("active");
        return theaterRepository.save(theater);
    }

    private List<Screen> seedRooms(List<Theater> theaters) {
        return List.of(
            ensureRoom(theaters.get(0), "Room 1", "Standard", 8, 10),
            ensureRoom(theaters.get(0), "Room 2", "Premium", 8, 12),
            ensureRoom(theaters.get(0), "Room 3", "4DX", 6, 10),
            ensureRoom(theaters.get(1), "Room 4", "IMAX", 10, 12),
            ensureRoom(theaters.get(1), "Room 5", "Standard", 8, 10)
        );
    }

    private Screen ensureRoom(Theater theater, String name, String type, int rows, int seatsPerRow) {
        Screen room = screenRepository.findByNameIgnoreCase(name).orElseGet(Screen::new);
        room.setTheater(theater);
        room.setName(name);
        room.setType(type);
        room.setRows(rows);
        room.setSeatsPerRow(seatsPerRow);
        room.setTotalSeats(rows * seatsPerRow);
        room.setStatus("active");
        return screenRepository.save(room);
    }

    private void normalizeRooms(Theater defaultTheater) {
        List<Screen> rooms = screenRepository.findAll();
        for (Screen room : rooms) {
            if (room.getTheater() == null) {
                room.setTheater(defaultTheater);
            }
            if (room.getRows() == null || room.getRows() < 1 || room.getSeatsPerRow() == null || room.getSeatsPerRow() < 1) {
                int totalSeats = room.getTotalSeats() == null || room.getTotalSeats() < 1 ? 80 : room.getTotalSeats();
                room.setSeatsPerRow(10);
                room.setRows((int) Math.ceil(totalSeats / 10.0));
                room.setTotalSeats(totalSeats);
            }
            if (room.getTotalSeats() == null || room.getTotalSeats() < 1) {
                room.setTotalSeats(room.getRows() * room.getSeatsPerRow());
            }
            if (room.getStatus() == null || room.getStatus().isBlank()) {
                room.setStatus("active");
            }
            if (room.getType() == null || room.getType().isBlank()) {
                room.setType("Standard");
            }
        }
        screenRepository.saveAll(rooms);
    }

    private List<Movie> seedMovies(Map<String, Genre> genres) {
        Movie action = ensureMovie(
            "Skyline Mission",
            "Skyline Mission",
            "A rescue pilot and a security analyst race through a locked-down city to stop a coordinated attack.",
            "Lan Tran",
            List.of("Quang Anh", "Mai Phuong", "David Chen"),
            Set.of(genres.get("Action"), genres.get("Sci-Fi")),
            125,
            LocalDate.now().minusDays(20),
            "T13",
            "English with Vietnamese subtitles",
            "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1600&q=80",
            "now-showing"
        );
        Movie comedy = ensureMovie(
            "Weekend Neighbors",
            "Weekend Neighbors",
            "Two families accidentally book the same holiday villa and turn a quiet weekend into friendly chaos.",
            "Minh Ho",
            List.of("Bao Lam", "Thu Ha", "Khanh Vy"),
            Set.of(genres.get("Comedy"), genres.get("Romance")),
            105,
            LocalDate.now().minusDays(12),
            "P",
            "Vietnamese",
            "https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1523207911345-32501502db22?auto=format&fit=crop&w=1600&q=80",
            "now-showing"
        );
        Movie horror = ensureMovie(
            "The Last Lantern",
            "The Last Lantern",
            "A museum curator investigates a haunted coastal village after a centuries-old lantern is uncovered.",
            "Huy Nguyen",
            List.of("Nha Uyen", "Hoang Phuc", "Le Tam"),
            Set.of(genres.get("Horror")),
            112,
            LocalDate.now().minusDays(5),
            "T16",
            "Vietnamese",
            "https://images.unsplash.com/photo-1505686994434-e3cc5abf1330?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?auto=format&fit=crop&w=1600&q=80",
            "now-showing"
        );
        Movie animation = ensureMovie(
            "Orbit Friends",
            "Orbit Friends",
            "A young inventor and her robot friends travel across a colorful galaxy to save their home station.",
            "An Le",
            List.of("Linh Chi", "Gia Bao", "Minh Khang"),
            Set.of(genres.get("Animation"), genres.get("Sci-Fi")),
            98,
            LocalDate.now().plusDays(18),
            "P",
            "Vietnamese dubbed",
            "https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80",
            "coming-soon"
        );
        return List.of(action, comedy, horror, animation);
    }

    private Movie ensureMovie(
        String title,
        String englishTitle,
        String description,
        String director,
        List<String> castMembers,
        Set<Genre> genres,
        int duration,
        LocalDate releaseDate,
        String rating,
        String language,
        String posterUrl,
        String bannerUrl,
        String status
    ) {
        Movie movie = movieRepository.findByTitleIgnoreCase(title).orElseGet(Movie::new);
        movie.setTitle(title);
        movie.setEnglishTitle(englishTitle);
        movie.setDescription(description);
        movie.setDirector(director);
        movie.setCastMembers(new ArrayList<>(castMembers));
        movie.setGenres(new LinkedHashSet<>(genres));
        movie.setDuration(duration);
        movie.setReleaseDate(releaseDate);
        movie.setRating(rating);
        movie.setLanguage(language);
        movie.setPosterUrl(posterUrl);
        movie.setBannerUrl(bannerUrl);
        movie.setTrailerUrl("https://www.youtube.com");
        movie.setStatus(status);
        if (movie.getViews() == null) {
            movie.setViews(0);
        }
        return movieRepository.save(movie);
    }

    private void normalizeMovies() {
        List<Movie> movies = movieRepository.findAll();
        for (Movie movie : movies) {
            if (movie.getStatus() == null || movie.getStatus().isBlank()) {
                movie.setStatus("now-showing");
            } else if ("NOW_SHOWING".equalsIgnoreCase(movie.getStatus())) {
                movie.setStatus("now-showing");
            } else if ("COMING_SOON".equalsIgnoreCase(movie.getStatus())) {
                movie.setStatus("coming-soon");
            } else if ("ENDED".equalsIgnoreCase(movie.getStatus())) {
                movie.setStatus("ended");
            }
        }
        movieRepository.saveAll(movies);
    }

    private List<Showtime> seedShowtimes(List<Movie> movies, List<Screen> rooms) {
        List<Showtime> showtimes = List.of(
            ensureShowtime(movies.get(0), rooms.get(0), 1, LocalTime.of(10, 0), "2D", "Phu de Viet", BigDecimal.valueOf(80000), 20),
            ensureShowtime(movies.get(0), rooms.get(1), 1, LocalTime.of(19, 30), "IMAX", "Phu de Viet", BigDecimal.valueOf(120000), 25),
            ensureShowtime(movies.get(1), rooms.get(0), 1, LocalTime.of(13, 30), "2D", "Tieng Viet", BigDecimal.valueOf(75000), 20),
            ensureShowtime(movies.get(1), rooms.get(4), 2, LocalTime.of(18, 0), "2D", "Tieng Viet", BigDecimal.valueOf(75000), 15),
            ensureShowtime(movies.get(2), rooms.get(2), 2, LocalTime.of(21, 15), "4DX", "Tieng Viet", BigDecimal.valueOf(115000), 25),
            ensureShowtime(movies.get(0), rooms.get(3), 3, LocalTime.of(20, 0), "IMAX", "Phu de Viet", BigDecimal.valueOf(130000), 25)
        );
        showtimes.forEach(this::ensureSeats);
        return showtimes;
    }

    private Showtime ensureShowtime(Movie movie, Screen room, int daysFromNow, LocalTime time, String format, String language, BigDecimal price, int cleaningMinutes) {
        Showtime showtime = showtimeRepository.findFirstByMovieIdAndScreenIdAndTimeOrderByIdAsc(movie.getId(), room.getId(), time)
            .orElseGet(Showtime::new);
        if (showtime.getId() != null && "deleted".equalsIgnoreCase(showtime.getStatus())) {
            return showtime;
        }
        LocalDate date = LocalDate.now().plusDays(daysFromNow);
        LocalDateTime start = LocalDateTime.of(date, time);
        LocalDateTime end = start.plusMinutes(movie.getDuration());
        showtime.setMovie(movie);
        showtime.setTheater(room.getTheater());
        showtime.setScreen(room);
        showtime.setDate(date);
        showtime.setTime(time);
        showtime.setStartTime(start);
        showtime.setEndTime(end);
        showtime.setRealEndTime(end.plusMinutes(cleaningMinutes));
        showtime.setCleaningTimeMinutes(cleaningMinutes);
        showtime.setFormat(format);
        showtime.setLanguage(language);
        showtime.setPrice(price);
        showtime.setTotalSeats(room.getTotalSeats());
        showtime.setStatus("active");
        Showtime saved = showtimeRepository.save(showtime);
        saved.setAvailableSeats((int) seatRepository.countByShowtimeIdAndStatus(saved.getId(), Seat.AVAILABLE));
        if (saved.getAvailableSeats() == 0 && seatRepository.countByShowtimeId(saved.getId()) == 0) {
            saved.setAvailableSeats(saved.getTotalSeats());
        }
        return showtimeRepository.save(saved);
    }

    private void normalizeShowtimes(Theater defaultTheater) {
        LocalDateTime now = LocalDateTime.now();
        List<Showtime> showtimes = showtimeRepository.findAll();
        for (Showtime showtime : showtimes) {
            if ("deleted".equalsIgnoreCase(showtime.getStatus())) {
                continue;
            }
            if (showtime.getTheater() == null) {
                showtime.setTheater(showtime.getScreen() != null && showtime.getScreen().getTheater() != null ? showtime.getScreen().getTheater() : defaultTheater);
            }
            if (showtime.getCleaningTimeMinutes() == null || showtime.getCleaningTimeMinutes() < 0) {
                showtime.setCleaningTimeMinutes(0);
            }
            if (showtime.getTotalSeats() == null && showtime.getScreen() != null) {
                showtime.setTotalSeats(showtime.getScreen().getTotalSeats());
            }
            if (showtime.getPrice() == null) {
                showtime.setPrice(BigDecimal.valueOf(80000));
            }
            if (showtime.getStartTime() == null && showtime.getDate() != null && showtime.getTime() != null) {
                showtime.setStartTime(LocalDateTime.of(showtime.getDate(), showtime.getTime()));
            }
            if (showtime.getStartTime() != null && !showtime.getStartTime().isAfter(now) && showtime.getMovie() != null) {
                long id = showtime.getId() == null ? 0L : showtime.getId();
                LocalDate date = LocalDate.now().plusDays(1 + Math.floorMod(id, 5));
                LocalTime time = showtime.getTime() == null ? LocalTime.of(10, 0) : showtime.getTime();
                showtime.setDate(date);
                showtime.setTime(time);
                showtime.setStartTime(LocalDateTime.of(date, time));
            }
            if (showtime.getStartTime() != null && showtime.getMovie() != null && showtime.getMovie().getDuration() != null) {
                showtime.setEndTime(showtime.getStartTime().plusMinutes(showtime.getMovie().getDuration()));
                showtime.setRealEndTime(showtime.getEndTime().plusMinutes(showtime.getCleaningTimeMinutes()));
            }
            if (showtime.getStatus() == null || showtime.getStatus().isBlank()) {
                showtime.setStatus("active");
            }
        }
        showtimeRepository.saveAll(showtimes);
    }

    private void ensureSeats(Showtime showtime) {
        if (seatRepository.countByShowtimeId(showtime.getId()) > 0) {
            return;
        }
        Screen screen = showtime.getScreen();
        int rows = Math.min(screen.getRows() == null ? 8 : screen.getRows(), ROWS.size());
        int seatsPerRow = screen.getSeatsPerRow() == null ? 10 : screen.getSeatsPerRow();
        List<Seat> seats = new ArrayList<>();
        for (int rowIndex = 0; rowIndex < rows; rowIndex++) {
            String row = ROWS.get(rowIndex);
            for (int number = 1; number <= seatsPerRow; number++) {
                String type = number >= seatsPerRow - 2 ? "VIP" : "STANDARD";
                Seat seat = new Seat();
                seat.setShowtime(showtime);
                seat.setSeatCode(row + number);
                seat.setRowLabel(row);
                seat.setSeatNumber(number);
                seat.setType(type);
                seat.setPrice(priceForType(showtime.getPrice(), type));
                seat.setStatus(Seat.AVAILABLE);
                seats.add(seat);
            }
        }
        seatRepository.saveAll(seats);
    }

    private void seedBanners(List<Movie> movies) {
        if (bannerRepository.count() == 0) {
            bannerRepository.saveAll(List.of(
                banner("movie", movies.get(0).getTitle(), null, null, movies.get(0), 1),
                banner("movie", movies.get(1).getTitle(), null, null, movies.get(1), 2),
                banner("event", "Member Day - Double Points", "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1600&q=80", "/movies", null, 3)
            ));
        }
    }

    private Banner banner(String type, String title, String imageUrl, String link, Movie movie, int order) {
        Banner banner = new Banner();
        banner.setType(type);
        banner.setTitle(title);
        banner.setImageUrl(imageUrl);
        banner.setLink(link);
        banner.setMovie(movie);
        banner.setDisplayOrder(order);
        banner.setStatus("active");
        return banner;
    }

    private void seedBookings(AppUser customer, List<Showtime> showtimes) {
        if (showtimes.isEmpty()) {
            return;
        }
        var existingBooking = bookingRepository.findByBookingCode("SEED-BK-001");
        if (existingBooking.isPresent()) {
            syncBookingSeats(existingBooking.get());
            ensurePayment(existingBooking.get(), "SEED-TXN-001");
            return;
        }
        Showtime showtime = showtimes.stream()
            .filter(item -> "active".equalsIgnoreCase(item.getStatus()))
            .findFirst()
            .orElse(null);
        if (showtime == null) {
            return;
        }
        ensureSeats(showtime);
        List<Seat> seats = seatRepository.findByShowtimeIdOrderByRowLabelAscSeatNumberAsc(showtime.getId()).stream()
            .filter(seat -> Seat.AVAILABLE.equals(seat.getStatus()))
            .filter(seat -> !bookingSeatRepository.existsByShowtimeIdAndSeatCode(showtime.getId(), seat.getSeatCode()))
            .limit(2)
            .toList();
        if (seats.size() < 2) {
            return;
        }
        BigDecimal total = seats.stream().map(Seat::getPrice).reduce(BigDecimal.ZERO, BigDecimal::add);
        Booking booking = new Booking();
        booking.setUser(customer);
        booking.setShowtime(showtime);
        booking.setSeatIds(seats.stream().map(Seat::getSeatCode).toList());
        booking.setTotalPrice(total);
        booking.setPaymentMethod("VnPay");
        booking.setBookingStatus("confirmed");
        booking.setPaymentStatus("completed");
        booking.setBookingDate(LocalDateTime.now().minusHours(6));
        booking.setBookingCode("SEED-BK-001");
        booking.setExpiryTime(LocalDateTime.now().plusMinutes(5));
        booking.setUsed(false);
        bookingRepository.save(booking);

        List<BookingSeat> bookingSeats = seats.stream().map(seat -> {
            BookingSeat bookingSeat = new BookingSeat();
            bookingSeat.setBooking(booking);
            bookingSeat.setShowtime(showtime);
            bookingSeat.setSeat(seat);
            bookingSeat.setSeatCode(seat.getSeatCode());
            bookingSeat.setSeatType(seat.getType());
            bookingSeat.setPrice(seat.getPrice());
            return bookingSeat;
        }).toList();
        bookingSeatRepository.saveAll(bookingSeats);

        seats.forEach(seat -> seat.setStatus(Seat.BOOKED));
        seatRepository.saveAll(seats);

        ensurePayment(booking, "SEED-TXN-001");
    }

    private void syncBookingSeats(Booking booking) {
        if (booking.getSeatIds() == null || booking.getSeatIds().isEmpty()) {
            return;
        }
        List<Seat> seats = seatRepository.findByShowtimeIdOrderByRowLabelAscSeatNumberAsc(booking.getShowtime().getId()).stream()
            .filter(seat -> booking.getSeatIds().contains(seat.getSeatCode()))
            .toList();
        seats.forEach(seat -> seat.setStatus(Seat.BOOKED));
        seatRepository.saveAll(seats);
    }

    private void ensurePayment(Booking booking, String transactionId) {
        if (paymentRepository.existsByBookingBookingCode(booking.getBookingCode())) {
            return;
        }
        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setAmount(booking.getTotalPrice());
        payment.setPaymentMethod(booking.getPaymentMethod());
        payment.setPaymentStatus("completed");
        payment.setPaymentDate(LocalDateTime.now().minusHours(6));
        payment.setTransactionId(transactionId);
        paymentRepository.save(payment);
    }

    private void seedRatings(List<AppUser> users, List<Movie> movies) {
        if (movies.isEmpty()) {
            return;
        }
        for (int i = 0; i < users.size(); i++) {
            Movie movie = movies.get(i % movies.size());
            AppUser user = users.get(i);
            if (ratingRepository.existsByMovieIdAndUserId(movie.getId(), user.getId())) {
                continue;
            }
            Rating rating = new Rating();
            rating.setMovie(movie);
            rating.setUser(user);
            rating.setScore(4 + (i % 2));
            rating.setComment(i % 2 == 0 ? "Good pacing, comfortable seats, and clear sound." : "A solid cinema experience for demo testing.");
            rating.setReviewedAt(LocalDateTime.now().minusDays(i + 1));
            rating.setStatus("published");
            ratingRepository.save(rating);
        }
    }

    private void syncAllShowtimeAvailability() {
        List<Showtime> showtimes = showtimeRepository.findAll();
        for (Showtime showtime : showtimes) {
            long total = seatRepository.countByShowtimeId(showtime.getId());
            long available = seatRepository.countByShowtimeIdAndStatus(showtime.getId(), Seat.AVAILABLE);
            if (total > 0) {
                showtime.setTotalSeats((int) total);
                showtime.setAvailableSeats((int) available);
            } else if (showtime.getScreen() != null) {
                showtime.setTotalSeats(showtime.getScreen().getTotalSeats());
                showtime.setAvailableSeats(showtime.getScreen().getTotalSeats());
            }
        }
        showtimeRepository.saveAll(showtimes);
    }

    private BigDecimal priceForType(BigDecimal basePrice, String type) {
        BigDecimal base = basePrice == null ? BigDecimal.valueOf(80000) : basePrice;
        if ("VIP".equalsIgnoreCase(type)) {
            return base.multiply(BigDecimal.valueOf(1.5)).setScale(0, RoundingMode.HALF_UP);
        }
        return base;
    }

    private String uniqueUsername(AppUser user) {
        String base = user.getEmail() == null ? "user" + user.getId() : user.getEmail().split("@")[0];
        return slugify(base) + "-" + user.getId();
    }

    private String slugify(String value) {
        return Normalizer.normalize(value, Normalizer.Form.NFD)
            .replaceAll("\\p{M}", "")
            .toLowerCase(Locale.ROOT)
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("(^-|-$)", "");
    }
}
