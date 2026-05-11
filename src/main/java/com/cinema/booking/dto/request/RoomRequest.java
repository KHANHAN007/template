package com.cinema.booking.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class RoomRequest {

    private Long id;

    @NotNull(message = "Vui lòng chọn rạp")
    private Long theaterId;

    @NotBlank(message = "Vui lòng nhập tên phòng")
    private String name;

    private String type = "Standard";

    @NotNull(message = "Vui lòng nhập số hàng ghế")
    @Min(value = 1, message = "Số hàng ghế phải lớn hơn 0")
    private Integer rows = 10;

    @NotNull(message = "Vui lòng nhập số ghế mỗi hàng")
    @Min(value = 1, message = "Số ghế mỗi hàng phải lớn hơn 0")
    private Integer seatsPerRow = 10;

    private String status = "active";

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getTheaterId() {
        return theaterId;
    }

    public void setTheaterId(Long theaterId) {
        this.theaterId = theaterId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Integer getRows() {
        return rows;
    }

    public void setRows(Integer rows) {
        this.rows = rows;
    }

    public Integer getSeatsPerRow() {
        return seatsPerRow;
    }

    public void setSeatsPerRow(Integer seatsPerRow) {
        this.seatsPerRow = seatsPerRow;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
