package com.cinema.booking.controller;

import com.cinema.booking.domain.AppUser;
import com.cinema.booking.domain.Banner;
import com.cinema.booking.dto.UserEditRequest;
import com.cinema.booking.dto.request.GenreRequest;
import com.cinema.booking.dto.request.RoomRequest;
import com.cinema.booking.dto.MovieForm;
import com.cinema.booking.dto.ShowtimeForm;
import com.cinema.booking.dto.TheaterForm;
import com.cinema.booking.repository.GenreRepository;
import com.cinema.booking.service.AdminWorkspaceService;
import com.cinema.booking.service.BookingService;
import com.cinema.booking.service.FormValidationException;
import com.cinema.booking.service.GenreService;
import com.cinema.booking.service.MovieService;
import com.cinema.booking.service.RoomService;
import com.cinema.booking.service.ShowtimeService;
import com.cinema.booking.service.TheaterService;
import com.cinema.booking.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class AdminController {

    private final MovieService movieService;
    private final TheaterService theaterService;
    private final GenreService genreService;
    private final RoomService roomService;
    private final ShowtimeService showtimeService;
    private final BookingService bookingService;
    private final UserService userService;
    private final AdminWorkspaceService adminWorkspaceService;
    private final GenreRepository genreRepository;

    public AdminController(
        MovieService movieService,
        TheaterService theaterService,
        GenreService genreService,
        RoomService roomService,
        ShowtimeService showtimeService,
        BookingService bookingService,
        UserService userService,
        AdminWorkspaceService adminWorkspaceService,
        GenreRepository genreRepository
    ) {
        this.movieService = movieService;
        this.theaterService = theaterService;
        this.genreService = genreService;
        this.roomService = roomService;
        this.showtimeService = showtimeService;
        this.bookingService = bookingService;
        this.userService = userService;
        this.adminWorkspaceService = adminWorkspaceService;
        this.genreRepository = genreRepository;
    }

    @GetMapping("/admin")
    public String adminRoot() {
        return "redirect:/admin/dashboard";
    }

    @ModelAttribute
    public void addAdminChrome(Model model, HttpServletRequest request) {
        String path = request.getRequestURI();
        if (path == null || !path.startsWith("/admin")) {
            return;
        }
        String[] parts = path.split("/");
        String section = parts.length > 2 && !parts[2].isBlank() ? parts[2] : "dashboard";
        model.addAttribute("adminSection", section);
    }

    @GetMapping({"/staff", "/staff/dashboard"})
    public String staffRoot() {
        return "redirect:/admin/dashboard";
    }

    @GetMapping("/admin/dashboard")
    public String dashboard(Model model) {
        var dashboard = adminWorkspaceService.dashboardSnapshot();
        model.addAttribute("totalMovies", dashboard.totalMovies());
        model.addAttribute("totalBookings", dashboard.totalBookings());
        model.addAttribute("totalRevenue", dashboard.totalRevenue());
        model.addAttribute("totalUsers", dashboard.totalUsers());
        model.addAttribute("recentBookings", dashboard.recentBookings());
        model.addAttribute("popularMovies", dashboard.popularMovies());
        return "admin/dashboard";
    }

    @GetMapping("/admin/movies")
    public String movies(
        @RequestParam(required = false) Long editId,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) Long genreId,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String rating,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        Model model
    ) {
        movieService.syncAllStatuses();
        MovieForm form = editId == null ? new MovieForm() : movieService.toForm(movieService.getMovie(editId));
        populateMovieModel(model, form, q, genreId, status);
        List<com.cinema.booking.domain.Movie> movies = movieService.search(blankToNull(status), genreId, q).stream()
            .filter(movie -> blankToNull(rating) == null || rating.equals(movie.getRating()))
            .toList();
        addPage(model, "movies", movies, page, size);
        model.addAttribute("rating", rating);
        model.addAttribute("ratingFilter", rating);
        return "admin/movies";
    }

    @PostMapping("/admin/movies/save")
    public String saveMovie(@Valid @ModelAttribute("movieForm") MovieForm form, BindingResult bindingResult, Model model, RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            populateMovieModel(model, form, null, null, null);
            model.addAttribute("openMovieModal", true);
            return "admin/movies";
        }
        try {
            movieService.save(form);
        } catch (FormValidationException ex) {
            bindingResult.rejectValue(ex.getField(), "movie.invalid", ex.getMessage());
            populateMovieModel(model, form, null, null, null);
            model.addAttribute("openMovieModal", true);
            return "admin/movies";
        }
        redirectAttributes.addFlashAttribute("successMessage", "Lưu phim thành công");
        return "redirect:/admin/movies";
    }

    @PostMapping("/admin/movies/{id}/delete")
    public String deleteMovie(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        runAdminMutation(() -> movieService.delete(id), "Xóa phim thành công", redirectAttributes);
        return "redirect:/admin/movies";
    }

    @GetMapping("/admin/theaters")
    public String theaters(
        @RequestParam(required = false) Long editId,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String city,
        @RequestParam(required = false) String status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        Model model
    ) {
        TheaterForm form = editId == null ? new TheaterForm() : theaterService.toForm(theaterService.get(editId));
        populateTheaterModel(model, form, q, city, status);
        addPage(model, "theaters", filterTheaters(theaterService.findAll(), q, city, status), page, size);
        return "admin/theaters";
    }

    @PostMapping("/admin/theaters/save")
    public String saveTheater(@Valid @ModelAttribute("theaterForm") TheaterForm form, BindingResult bindingResult, Model model, RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            populateTheaterModel(model, form, null, null, null);
            model.addAttribute("openTheaterModal", true);
            return "admin/theaters";
        }
        theaterService.save(form);
        redirectAttributes.addFlashAttribute("successMessage", "Lưu rạp thành công");
        return "redirect:/admin/theaters";
    }

    @PostMapping("/admin/theaters/{id}/delete")
    public String deleteTheater(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        runAdminMutation(() -> theaterService.delete(id), "Xóa rạp thành công", redirectAttributes);
        return "redirect:/admin/theaters";
    }

    @GetMapping("/admin/genres")
    public String genres(
        @RequestParam(required = false) Long editId,
        @RequestParam(required = false) String q,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        Model model
    ) {
        GenreRequest form = editId == null ? new GenreRequest() : genreService.toRequest(genreService.get(editId));
        populateGenreModel(model, form, q);
        addPage(model, "genres", genreService.findAll().stream()
            .filter(genre -> matches(genre.getName(), q) || matches(genre.getSlug(), q) || matches(genre.getDescription(), q))
            .toList(), page, size);
        return "admin/genres";
    }

    @PostMapping("/admin/genres/save")
    public String saveGenre(@Valid @ModelAttribute("genreRequest") GenreRequest form, BindingResult bindingResult, Model model, RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            populateGenreModel(model, form, null);
            model.addAttribute("openGenreModal", true);
            return "admin/genres";
        }
        try {
            genreService.save(form);
        } catch (FormValidationException ex) {
            bindingResult.rejectValue(ex.getField(), "genre.invalid", ex.getMessage());
            populateGenreModel(model, form, null);
            model.addAttribute("openGenreModal", true);
            return "admin/genres";
        }
        redirectAttributes.addFlashAttribute("successMessage", "Lưu thể loại thành công");
        return "redirect:/admin/genres";
    }

    @PostMapping("/admin/genres/{id}/delete")
    public String deleteGenre(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        runAdminMutation(() -> genreService.delete(id), "Xóa thể loại thành công", redirectAttributes);
        return "redirect:/admin/genres";
    }

    @GetMapping("/admin/rooms")
    public String rooms(
        @RequestParam(required = false) Long editId,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) Long theaterId,
        @RequestParam(required = false) String type,
        @RequestParam(required = false) String status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        Model model
    ) {
        RoomRequest form = editId == null ? new RoomRequest() : roomService.toRequest(roomService.get(editId));
        populateRoomModel(model, form, q, theaterId, type, status);
        addPage(model, "rooms", filterRooms(q, theaterId, type, status), page, size);
        return "admin/rooms";
    }

    @PostMapping("/admin/rooms/save")
    public String saveRoom(@Valid @ModelAttribute("roomRequest") RoomRequest form, BindingResult bindingResult, Model model, RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            populateRoomModel(model, form, null, null, null, null);
            model.addAttribute("openRoomModal", true);
            return "admin/rooms";
        }
        try {
            roomService.save(form);
        } catch (FormValidationException ex) {
            bindingResult.rejectValue(ex.getField(), "room.invalid", ex.getMessage());
            populateRoomModel(model, form, null, null, null, null);
            model.addAttribute("openRoomModal", true);
            return "admin/rooms";
        }
        redirectAttributes.addFlashAttribute("successMessage", "Lưu phòng thành công");
        return "redirect:/admin/rooms";
    }

    @PostMapping("/admin/rooms/{id}/delete")
    public String deleteRoom(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        runAdminMutation(() -> roomService.delete(id), "Xóa phòng thành công", redirectAttributes);
        return "redirect:/admin/rooms";
    }

    @GetMapping("/admin/showtimes")
    public String showtimes(
        @RequestParam(required = false) Long editId,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) Long movieId,
        @RequestParam(required = false) Long theaterId,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) LocalDate date,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        Model model
    ) {
        ShowtimeForm form = editId == null ? new ShowtimeForm() : showtimeService.toForm(showtimeService.get(editId));
        populateShowtimeModel(model, form, q, movieId, theaterId, status, date);
        addPage(model, "showtimes", showtimeService.searchAdmin(q, movieId, theaterId, status, date), page, size);
        return "admin/showtimes";
    }

    @PostMapping("/admin/showtimes/save")
    public String saveShowtime(@Valid @ModelAttribute("showtimeForm") ShowtimeForm form, BindingResult bindingResult, Model model, RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            populateShowtimeModel(model, form, null, null, null, null, null);
            model.addAttribute("openShowtimeModal", true);
            return "admin/showtimes";
        }
        try {
            showtimeService.save(form);
        } catch (FormValidationException ex) {
            bindingResult.rejectValue(ex.getField(), "showtime.invalid", ex.getMessage());
            populateShowtimeModel(model, form, null, null, null, null, null);
            model.addAttribute("openShowtimeModal", true);
            return "admin/showtimes";
        }
        redirectAttributes.addFlashAttribute("successMessage", "Lưu suất chiếu thành công");
        return "redirect:/admin/showtimes";
    }

    @PostMapping("/admin/showtimes/{id}/delete")
    public String deleteShowtime(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        runAdminMutation(() -> showtimeService.delete(id), "Xóa suất chiếu thành công", redirectAttributes);
        return "redirect:/admin/showtimes";
    }

    @GetMapping("/admin/bookings")
    public String bookings(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String bookingStatus,
        @RequestParam(required = false) String paymentStatus,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        Model model
    ) {
        addPage(model, "bookings", bookingService.searchAdmin(q, bookingStatus, paymentStatus), page, size);
        model.addAttribute("q", q);
        model.addAttribute("bookingStatus", bookingStatus);
        model.addAttribute("bookingStatusFilter", bookingStatus);
        model.addAttribute("paymentStatus", paymentStatus);
        model.addAttribute("paymentStatusFilter", paymentStatus);
        return "admin/bookings";
    }

    @GetMapping("/admin/bookings/{id}")
    public String bookingDetail(@PathVariable Long id, Model model) {
        model.addAttribute("booking", bookingService.findById(id));
        return "admin/booking-detail";
    }

    @PostMapping("/admin/bookings/{id}/cancel")
    public String cancelBooking(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        runAdminMutation(() -> bookingService.cancelByAdmin(id), "Hủy vé và giải phóng ghế thành công", redirectAttributes);
        return "redirect:/admin/bookings/" + id;
    }

    @GetMapping("/admin/users")
    public String users(
        @RequestParam(required = false) Long editId,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String role,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String membershipLevel,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        Model model
    ) {
        UserEditRequest form = editId == null ? new UserEditRequest() : userService.toEditRequest(userService.get(editId));
        populateUserModel(model, form, q, role, status, membershipLevel);
        addPage(model, "users", userService.searchAdmin(q, role, status, membershipLevel), page, size);
        return "admin/users";
    }

    @PostMapping("/admin/users/{id}/edit")
    public String updateUser(
        @PathVariable Long id,
        @Valid @ModelAttribute("userEditRequest") UserEditRequest form,
        BindingResult bindingResult,
        Authentication authentication,
        Model model,
        RedirectAttributes redirectAttributes
    ) {
        form.setId(id);
        if (bindingResult.hasErrors()) {
            populateUserModel(model, form, null, null, null, null);
            model.addAttribute("openUserModal", true);
            return "admin/users";
        }
        try {
            userService.updateFromAdmin(form, userService.currentAccount(authentication));
        } catch (IllegalStateException ex) {
            bindingResult.reject("user.invalid", ex.getMessage());
            populateUserModel(model, form, null, null, null, null);
            model.addAttribute("openUserModal", true);
            return "admin/users";
        }
        redirectAttributes.addFlashAttribute("successMessage", "Cập nhật người dùng thành công");
        return "redirect:/admin/users";
    }

    @PostMapping("/admin/users/{id}/disable")
    public String disableUser(@PathVariable Long id, Authentication authentication, RedirectAttributes redirectAttributes) {
        AppUser current = userService.currentAccount(authentication);
        runAdminMutation(() -> userService.disable(id, current), "Khóa người dùng thành công", redirectAttributes);
        return "redirect:/admin/users";
    }

    @PostMapping("/admin/users/{id}/delete")
    public String deleteUser(@PathVariable Long id, Authentication authentication, RedirectAttributes redirectAttributes) {
        AppUser current = userService.currentAccount(authentication);
        runAdminMutation(() -> userService.delete(id, current), "Xóa người dùng thành công", redirectAttributes);
        return "redirect:/admin/users";
    }

    @GetMapping("/admin/reports")
    public String reports(Model model) {
        var report = adminWorkspaceService.reportSnapshot();
        model.addAttribute("totalRevenue", report.totalRevenue());
        model.addAttribute("totalBookings", report.totalBookings());
        model.addAttribute("totalCustomers", report.totalCustomers());
        model.addAttribute("growthRate", report.growthRate());
        model.addAttribute("movieRevenue", report.movieRevenue());
        model.addAttribute("theaterRevenue", report.theaterRevenue());
        return "admin/reports";
    }

    @GetMapping("/admin/banners")
    public String banners(
        @RequestParam(required = false) Long editId,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String type,
        @RequestParam(required = false) String status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        Model model
    ) {
        var bannerPage = adminWorkspaceService.bannerPage();
        Banner bannerForm = editId == null ? new Banner() : adminWorkspaceService.getBanner(editId);
        addPage(model, "banners", filterBanners(bannerPage.banners(), q, type, status), page, size);
        model.addAttribute("bannerForm", bannerForm);
        model.addAttribute("movies", bannerPage.movies());
        model.addAttribute("q", q);
        model.addAttribute("type", type);
        model.addAttribute("status", status);
        model.addAttribute("typeFilter", type);
        model.addAttribute("statusFilter", status);
        model.addAttribute("openBannerModal", editId != null);
        return "admin/banners";
    }

    @PostMapping("/admin/banners/save")
    public String saveBanner(
        @RequestParam(required = false) Long id,
        @RequestParam String type,
        @RequestParam(required = false) Long movieId,
        @RequestParam(required = false) String title,
        @RequestParam(required = false) MultipartFile imageFile,
        @RequestParam(required = false) String link,
        @RequestParam(defaultValue = "1") Integer displayOrder,
        @RequestParam(defaultValue = "active") String status,
        RedirectAttributes redirectAttributes
    ) {
        runAdminMutation(
            () -> adminWorkspaceService.saveBanner(new AdminWorkspaceService.BannerCommand(id, type, movieId, title, imageFile, link, displayOrder, status)),
            "Lưu banner thành công",
            redirectAttributes
        );
        return "redirect:/admin/banners";
    }

    @PostMapping("/admin/banners/{id}/delete")
    public String deleteBanner(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        runAdminMutation(() -> adminWorkspaceService.deleteBanner(id), "Xóa banner thành công", redirectAttributes);
        return "redirect:/admin/banners";
    }

    private void populateMovieModel(Model model, MovieForm form, String q, Long genreId, String status) {
        model.addAttribute("movieForm", form);
        model.addAttribute("movies", movieService.search(blankToNull(status), genreId, q));
        model.addAttribute("genres", genreRepository.findAll());
        model.addAttribute("q", q);
        model.addAttribute("genreId", genreId);
        model.addAttribute("status", status);
        boolean movieHasShowtimes = movieService.hasVisibleShowtimes(form.getId());
        boolean movieHasBanners = movieService.hasBanners(form.getId());
        model.addAttribute("movieHasShowtimes", movieHasShowtimes);
        model.addAttribute("movieHasBanners", movieHasBanners);
        model.addAttribute("movieStatusLocked", movieHasShowtimes || movieHasBanners);
        model.addAttribute("openMovieModal", form.getId() != null);
    }

    private void populateTheaterModel(Model model, TheaterForm form, String q, String city, String status) {
        model.addAttribute("theaterForm", form);
        model.addAttribute("theaters", filterTheaters(theaterService.findAll(), q, city, status));
        model.addAttribute("q", q);
        model.addAttribute("city", city);
        model.addAttribute("status", status);
        model.addAttribute("openTheaterModal", form.getId() != null);
    }

    private void populateGenreModel(Model model, GenreRequest form, String q) {
        model.addAttribute("genreRequest", form);
        model.addAttribute("genres", genreService.findAll().stream()
            .filter(genre -> matches(genre.getName(), q) || matches(genre.getSlug(), q) || matches(genre.getDescription(), q))
            .toList());
        model.addAttribute("q", q);
        model.addAttribute("openGenreModal", form.getId() != null);
    }

    private void populateRoomModel(Model model, RoomRequest form, String q, Long theaterId, String type, String status) {
        model.addAttribute("roomRequest", form);
        model.addAttribute("rooms", filterRooms(q, theaterId, type, status));
        model.addAttribute("theaters", theaterService.findAll());
        model.addAttribute("q", q);
        model.addAttribute("theaterId", theaterId);
        model.addAttribute("type", type);
        model.addAttribute("status", status);
        model.addAttribute("openRoomModal", form.getId() != null);
    }

    private void populateShowtimeModel(Model model, ShowtimeForm form, String q, Long movieId, Long theaterId, String status, LocalDate date) {
        model.addAttribute("showtimeForm", form);
        model.addAttribute("showtimes", showtimeService.searchAdmin(q, movieId, theaterId, status, date));
        model.addAttribute("movies", movieService.findAll());
        model.addAttribute("theaters", theaterService.findAll());
        model.addAttribute("screens", roomService.findAll());
        model.addAttribute("q", q);
        model.addAttribute("movieId", movieId);
        model.addAttribute("theaterId", theaterId);
        model.addAttribute("status", status);
        model.addAttribute("date", date);
        model.addAttribute("openShowtimeModal", form.getId() != null);
    }

    private void populateUserModel(Model model, UserEditRequest form, String q, String role, String status, String membershipLevel) {
        model.addAttribute("userEditRequest", form);
        model.addAttribute("users", userService.searchAdmin(q, role, status, membershipLevel));
        model.addAttribute("q", q);
        model.addAttribute("role", role);
        model.addAttribute("status", status);
        model.addAttribute("membershipLevel", membershipLevel);
        model.addAttribute("openUserModal", form.getId() != null);
    }

    private <T> void addPage(Model model, String attributeName, List<T> items, int page, int size) {
        Page<T> pageData = paginate(items, page, size);
        model.addAttribute(attributeName, pageData.getContent());
        model.addAttribute("pageData", pageData);
    }

    private <T> Page<T> paginate(List<T> items, int page, int size) {
        int safeSize = Math.max(1, Math.min(size, 50));
        int total = items == null ? 0 : items.size();
        int totalPages = total == 0 ? 1 : (int) Math.ceil((double) total / safeSize);
        int safePage = Math.max(0, Math.min(page, totalPages - 1));
        int start = Math.min(safePage * safeSize, total);
        int end = Math.min(start + safeSize, total);
        List<T> content = items == null ? List.of() : items.subList(start, end);
        return new PageImpl<>(content, PageRequest.of(safePage, safeSize), total);
    }

    private void runAdminMutation(Runnable action, String successMessage, RedirectAttributes redirectAttributes) {
        try {
            action.run();
            redirectAttributes.addFlashAttribute("successMessage", successMessage);
        } catch (IllegalStateException | IllegalArgumentException | FormValidationException ex) {
            redirectAttributes.addFlashAttribute("errorMessage", ex.getMessage());
        }
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private boolean matches(String value, String query) {
        String compactQuery = blankToNull(query);
        return compactQuery == null || (value != null && value.toLowerCase().contains(compactQuery.toLowerCase()));
    }

    private java.util.List<com.cinema.booking.domain.Theater> filterTheaters(java.util.List<com.cinema.booking.domain.Theater> theaters, String q, String city, String status) {
        return theaters.stream()
            .filter(theater -> blankToNull(q) == null || matches(theater.getName(), q) || matches(theater.getAddress(), q) || matches(theater.getPhone(), q))
            .filter(theater -> blankToNull(city) == null || city.equals(theater.getCity()))
            .filter(theater -> blankToNull(status) == null || status.equals(theater.getStatus()))
            .toList();
    }

    private List<com.cinema.booking.domain.Screen> filterRooms(String q, Long theaterId, String type, String status) {
        return roomService.findAll().stream()
            .filter(room -> blankToNull(q) == null || matches(room.getName(), q) || matches(room.getType(), q) || (room.getTheater() != null && matches(room.getTheater().getName(), q)))
            .filter(room -> theaterId == null || (room.getTheater() != null && theaterId.equals(room.getTheater().getId())))
            .filter(room -> blankToNull(type) == null || type.equals(room.getType()))
            .filter(room -> blankToNull(status) == null || status.equals(room.getStatus()))
            .toList();
    }

    private java.util.List<com.cinema.booking.domain.Banner> filterBanners(java.util.List<com.cinema.booking.domain.Banner> banners, String q, String type, String status) {
        return banners.stream()
            .filter(banner -> blankToNull(q) == null
                || matches(banner.getTitle(), q)
                || (banner.getMovie() != null && matches(banner.getMovie().getTitle(), q)))
            .filter(banner -> blankToNull(type) == null || type.equals(banner.getType()))
            .filter(banner -> blankToNull(status) == null || status.equals(banner.getStatus()))
            .toList();
    }

}
