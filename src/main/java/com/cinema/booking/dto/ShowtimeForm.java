package com.cinema.booking.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import org.springframework.format.annotation.DateTimeFormat;

public class ShowtimeForm {

    private Long id;

    @NotNull(message = "Vui lòng chọn phim")
    private Long movieId;

    @NotNull(message = "Vui lòng chọn rạp")
    private Long theaterId;

    @NotNull(message = "Vui lòng chọn phòng chiếu")
    private Long screenId;

    @NotNull(message = "Vui lòng chọn ngày chiếu")
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate date;

    @NotNull(message = "Vui lòng chọn giờ chiếu")
    @DateTimeFormat(pattern = "HH:mm")
    private LocalTime time;

    private String format = "2D";

    private String language = "Phụ đề Việt";

    @NotNull(message = "Vui lòng nhập giá vé")
    @PositiveOrZero(message = "Giá vé phải lớn hơn hoặc bằng 0")
    private BigDecimal price = BigDecimal.valueOf(80000);

    @Min(value = 0, message = "Thời gian dọn phòng phải lớn hơn hoặc bằng 0")
    private Integer cleaningTimeMinutes = 0;

    @Min(0)
    private Integer availableSeats;

    @Min(1)
    private Integer totalSeats;

    private String status = "active";

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getMovieId() {
        return movieId;
    }

    public void setMovieId(Long movieId) {
        this.movieId = movieId;
    }

    public Long getTheaterId() {
        return theaterId;
    }

    public void setTheaterId(Long theaterId) {
        this.theaterId = theaterId;
    }

    public Long getScreenId() {
        return screenId;
    }

    public void setScreenId(Long screenId) {
        this.screenId = screenId;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public LocalTime getTime() {
        return time;
    }

    public void setTime(LocalTime time) {
        this.time = time;
    }

    public String getFormat() {
        return format;
    }

    public void setFormat(String format) {
        this.format = format;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Integer getCleaningTimeMinutes() {
        return cleaningTimeMinutes;
    }

    public void setCleaningTimeMinutes(Integer cleaningTimeMinutes) {
        this.cleaningTimeMinutes = cleaningTimeMinutes;
    }

    public Integer getAvailableSeats() {
        return availableSeats;
    }

    public void setAvailableSeats(Integer availableSeats) {
        this.availableSeats = availableSeats;
    }

    public Integer getTotalSeats() {
        return totalSeats;
    }

    public void setTotalSeats(Integer totalSeats) {
        this.totalSeats = totalSeats;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
