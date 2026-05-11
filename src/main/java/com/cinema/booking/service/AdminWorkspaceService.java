package com.cinema.booking.service;

import com.cinema.booking.domain.Banner;
import com.cinema.booking.domain.Booking;
import com.cinema.booking.domain.Movie;
import com.cinema.booking.repository.BannerRepository;
import com.cinema.booking.repository.BookingRepository;
import com.cinema.booking.repository.MovieRepository;
import com.cinema.booking.repository.UserRepository;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminWorkspaceService {

    private final BookingService bookingService;
    private final MovieService movieService;
    private final ContentService contentService;
    private final MovieRepository movieRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final BannerRepository bannerRepository;
    private final MediaStorageService mediaStorageService;

    public AdminWorkspaceService(
        BookingService bookingService,
        MovieService movieService,
        ContentService contentService,
        MovieRepository movieRepository,
        UserRepository userRepository,
        BookingRepository bookingRepository,
        BannerRepository bannerRepository,
        MediaStorageService mediaStorageService
    ) {
        this.bookingService = bookingService;
        this.movieService = movieService;
        this.contentService = contentService;
        this.movieRepository = movieRepository;
        this.userRepository = userRepository;
        this.bookingRepository = bookingRepository;
        this.bannerRepository = bannerRepository;
        this.mediaStorageService = mediaStorageService;
    }

    public DashboardSnapshot dashboardSnapshot() {
        List<Movie> popularMovies = movieService.findAll().stream()
            .sorted(Comparator.comparing(Movie::getViews, Comparator.nullsLast(Comparator.reverseOrder())))
            .limit(5)
            .toList();
        return new DashboardSnapshot(
            movieRepository.count(),
            bookingService.countBookings(),
            bookingService.totalCompletedRevenue(),
            userRepository.count(),
            bookingService.findRecent(),
            popularMovies
        );
    }

    public ReportSnapshot reportSnapshot() {
        List<Booking> bookings = bookingRepository.findAllWithDetails();
        List<Booking> paidBookings = bookings.stream()
            .filter(this::isPaid)
            .toList();
        BigDecimal revenue = paidBookings.stream()
            .map(Booking::getTotalPrice)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        long confirmed = bookings.stream().filter(this::isConfirmed).count();
        long customers = bookings.stream().map(booking -> booking.getUser().getId()).distinct().count();
        return new ReportSnapshot(
            revenue,
            confirmed,
            customers,
            BigDecimal.ZERO,
            revenueByMovie(paidBookings),
            revenueByTheater(paidBookings)
        );
    }

    public BannerPage bannerPage() {
        return new BannerPage(contentService.allBanners(), movieService.findAll());
    }

    public Banner getBanner(Long id) {
        return bannerRepository.findById(id)
            .orElseThrow(() -> new IllegalStateException("Không tìm thấy banner"));
    }

    @Transactional
    public void saveBanner(BannerCommand command) {
        Banner banner = command.id() == null
            ? new Banner()
            : bannerRepository.findById(command.id()).orElseThrow(() -> new IllegalStateException("Không tìm thấy banner"));
        String type = command.type() == null || command.type().isBlank() ? "movie" : command.type().trim();
        Movie movie = null;
        if ("movie".equals(type)) {
            if (command.movieId() == null) {
                throw new IllegalStateException("Banner phim phải chọn phim");
            }
            movie = movieRepository.findById(command.movieId())
                .orElseThrow(() -> new IllegalStateException("Không tìm thấy phim cho banner"));
            if (!MovieService.STATUS_NOW_SHOWING.equals(movie.getStatus())) {
                throw new IllegalStateException("Chỉ phim đang chiếu mới được dùng làm banner");
            }
            banner.setTitle(null);
            banner.setImageUrl(null);
        } else {
            String imageUrl = mediaStorageService.storeBannerImage(command.imageFile());
            if (command.title() == null || command.title().isBlank()) {
                throw new IllegalStateException("Banner sự kiện phải có tiêu đề");
            }
            if (imageUrl == null && (banner.getImageUrl() == null || banner.getImageUrl().isBlank())) {
                throw new IllegalStateException("Banner sự kiện phải chọn file ảnh");
            }
            banner.setTitle(command.title().trim());
            banner.setImageUrl(imageUrl == null ? banner.getImageUrl() : imageUrl);
        }
        banner.setType(type);
        banner.setLink(command.link());
        int requestedOrder = Math.max(1, command.displayOrder() == null ? 1 : command.displayOrder());
        banner.setDisplayOrder(requestedOrder);
        banner.setStatus(command.status() == null || command.status().isBlank() ? "active" : command.status());
        banner.setMovie(movie);
        Banner saved = bannerRepository.saveAndFlush(banner);
        reorderBanners(saved, requestedOrder);
    }

    @Transactional
    public void deleteBanner(Long id) {
        bannerRepository.deleteById(id);
        compactBannerOrders(null);
    }

    private void reorderBanners(Banner target, int requestedOrder) {
        List<Banner> ordered = new ArrayList<>(bannerRepository.findAllByOrderByDisplayOrderAscIdAsc());
        ordered.removeIf(banner -> banner.getId().equals(target.getId()));
        int insertIndex = Math.min(Math.max(requestedOrder - 1, 0), ordered.size());
        ordered.add(insertIndex, target);
        for (int index = 0; index < ordered.size(); index++) {
            ordered.get(index).setDisplayOrder(index + 1);
        }
        bannerRepository.saveAll(ordered);
    }

    private void compactBannerOrders(Long excludedId) {
        List<Banner> ordered = new ArrayList<>(bannerRepository.findAllByOrderByDisplayOrderAscIdAsc());
        ordered.removeIf(banner -> excludedId != null && banner.getId().equals(excludedId));
        for (int index = 0; index < ordered.size(); index++) {
            ordered.get(index).setDisplayOrder(index + 1);
        }
        bannerRepository.saveAll(ordered);
    }

    private List<RevenueLine> revenueByMovie(List<Booking> paidBookings) {
        return paidBookings.stream()
            .collect(Collectors.groupingBy(booking -> booking.getShowtime().getMovie().getTitle()))
            .entrySet().stream()
            .map(entry -> new RevenueLine(entry.getKey(), entry.getValue().size(), sum(entry.getValue())))
            .sorted(Comparator.comparing(RevenueLine::revenue).reversed())
            .toList();
    }

    private List<RevenueLine> revenueByTheater(List<Booking> paidBookings) {
        return paidBookings.stream()
            .collect(Collectors.groupingBy(booking -> booking.getShowtime().getTheater() == null ? "Chưa gán rạp" : booking.getShowtime().getTheater().getName()))
            .entrySet().stream()
            .map(entry -> new RevenueLine(entry.getKey(), entry.getValue().size(), sum(entry.getValue())))
            .sorted(Comparator.comparing(RevenueLine::revenue).reversed())
            .toList();
    }

    private boolean isPaid(Booking booking) {
        return "completed".equals(booking.getPaymentStatus());
    }

    private boolean isConfirmed(Booking booking) {
        return "confirmed".equals(booking.getBookingStatus());
    }

    private BigDecimal sum(List<Booking> bookings) {
        return bookings.stream().map(Booking::getTotalPrice).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public record DashboardSnapshot(
        long totalMovies,
        long totalBookings,
        BigDecimal totalRevenue,
        long totalUsers,
        List<Booking> recentBookings,
        List<Movie> popularMovies
    ) {
    }

    public record ReportSnapshot(
        BigDecimal totalRevenue,
        long totalBookings,
        long totalCustomers,
        BigDecimal growthRate,
        List<RevenueLine> movieRevenue,
        List<RevenueLine> theaterRevenue
    ) {
    }

    public record BannerPage(List<Banner> banners, List<Movie> movies) {
    }

    public record BannerCommand(
        Long id,
        String type,
        Long movieId,
        String title,
        org.springframework.web.multipart.MultipartFile imageFile,
        String link,
        Integer displayOrder,
        String status
    ) {
    }

    public record RevenueLine(String name, int bookings, BigDecimal revenue) {
    }
}
