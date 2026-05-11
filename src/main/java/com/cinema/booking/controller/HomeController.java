package com.cinema.booking.controller;

import com.cinema.booking.service.ClientCatalogService;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
public class HomeController {

    private final ClientCatalogService catalogService;

    public HomeController(ClientCatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/")
    public String home(Model model) {
        var page = catalogService.homeCatalog();
        model.addAttribute("banners", page.banners());
        model.addAttribute("nowShowingMovies", page.nowShowingMovies());
        model.addAttribute("comingSoonMovies", page.comingSoonMovies());
        return "user/home";
    }

    @GetMapping("/movies")
    public String movies(
        @RequestParam(defaultValue = "now-showing") String status,
        @RequestParam(required = false) Long genreId,
        @RequestParam(required = false, name = "search") String query,
        Model model
    ) {
        var page = catalogService.movieSearch(status, genreId, query);
        model.addAttribute("movies", page.movies());
        model.addAttribute("genres", page.genres());
        model.addAttribute("activeStatus", page.activeStatus());
        model.addAttribute("selectedGenre", page.selectedGenre());
        model.addAttribute("search", page.search());
        model.addAttribute("today", page.today());
        return "user/movies";
    }

    @GetMapping("/movies/{id}")
    public String movieDetail(
        @PathVariable Long id,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
        Model model
    ) {
        var page = catalogService.movieSchedule(id, date);
        model.addAttribute("movie", page.movie());
        model.addAttribute("movieHeroImage", page.movieHeroImage());
        model.addAttribute("movieDefaultFormat", page.movieDefaultFormat());
        model.addAttribute("availableDates", page.availableDates());
        model.addAttribute("selectedDate", page.selectedDate());
        model.addAttribute("showtimes", page.showtimes());
        model.addAttribute("showtimesByTheater", page.showtimesByTheater());
        return "user/movie-detail";
    }

    @GetMapping("/cinemas")
    public String cinemas(@RequestParam(required = false, name = "search") String query, Model model) {
        var page = catalogService.cinemas(query);
        model.addAttribute("cinemas", page.cinemas());
        model.addAttribute("search", page.search());
        return "user/cinemas";
    }

}
