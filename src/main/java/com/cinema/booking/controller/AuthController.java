package com.cinema.booking.controller;

import com.cinema.booking.dto.request.LoginRequest;
import com.cinema.booking.dto.request.RegisterRequest;
import com.cinema.booking.service.AuthService;
import com.cinema.booking.service.LoginSessionService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class AuthController {

    private final AuthService authService;
    private final LoginSessionService loginSessionService;

    public AuthController(AuthService authService, LoginSessionService loginSessionService) {
        this.authService = authService;
        this.loginSessionService = loginSessionService;
    }

    @GetMapping("/login")
    public String login(Model model) {
        if (!model.containsAttribute("loginRequest")) {
            model.addAttribute("loginRequest", new LoginRequest());
        }
        return "auth/login";
    }

    @PostMapping("/login")
    public String login(
        @Valid @ModelAttribute("loginRequest") LoginRequest loginRequest,
        BindingResult bindingResult,
        HttpServletRequest request,
        HttpServletResponse response
    ) {
        if (bindingResult.hasErrors()) {
            return "auth/login";
        }
        try {
            Authentication authentication = loginSessionService.login(loginRequest, request, response);
            return loginSessionService.landingPage(authentication);
        } catch (AuthenticationException ex) {
            bindingResult.reject("login.failed", "Email hoặc mật khẩu không đúng");
            return "auth/login";
        }
    }

    @GetMapping("/register")
    public String register(Model model) {
        if (!model.containsAttribute("registerRequest")) {
            model.addAttribute("registerRequest", new RegisterRequest());
        }
        return "auth/register";
    }

    @PostMapping("/register")
    public String register(
        @Valid @ModelAttribute RegisterRequest registerRequest,
        BindingResult bindingResult,
        RedirectAttributes redirectAttributes
    ) {
        authService.validateRegistration(registerRequest, bindingResult);
        if (bindingResult.hasErrors()) {
            return "auth/register";
        }
        authService.register(registerRequest);
        redirectAttributes.addFlashAttribute("successMessage", "Đăng ký thành công. Vui lòng đăng nhập.");
        return "redirect:/login";
    }
}
