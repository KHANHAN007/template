package com.cinema.booking.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class UserEditRequest {

    private Long id;

    @NotBlank(message = "Vui lòng nhập họ tên")
    private String fullName;

    @Email(message = "Email không hợp lệ")
    @NotBlank(message = "Vui lòng nhập email")
    private String email;

    private String phone;

    @NotBlank(message = "Vui lòng chọn quyền")
    private String role;

    @NotBlank(message = "Vui lòng chọn trạng thái")
    private String status;

    @NotBlank(message = "Vui lòng chọn hạng")
    private String membershipLevel;

    @Min(value = 0, message = "Điểm không được âm")
    private Integer points = 0;
}
