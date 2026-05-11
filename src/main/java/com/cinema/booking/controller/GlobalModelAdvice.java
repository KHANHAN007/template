package com.cinema.booking.controller;

import com.cinema.booking.domain.AppUser;
import com.cinema.booking.service.UserService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;

@ControllerAdvice
public class GlobalModelAdvice {

    private final UserService userService;

    public GlobalModelAdvice(UserService userService) {
        this.userService = userService;
    }

    @ModelAttribute("appName")
    public String appName() {
        return "NCC Cinema";
    }

    @ModelAttribute("currentUser")
    public AppUser currentUser(Authentication authentication) {
        return userService.currentAccount(authentication);
    }
}
