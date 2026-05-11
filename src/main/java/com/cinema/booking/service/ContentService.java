package com.cinema.booking.service;

import com.cinema.booking.domain.Banner;
import com.cinema.booking.repository.BannerRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ContentService {

    private final BannerRepository bannerRepository;

    public ContentService(BannerRepository bannerRepository) {
        this.bannerRepository = bannerRepository;
    }

    public List<Banner> activeBanners() {
        return bannerRepository.findByStatusOrderByDisplayOrderAsc("active");
    }

    public List<Banner> allBanners() {
        return bannerRepository.findAll();
    }
}
