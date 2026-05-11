package com.cinema.booking.service;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;

@Service
public class TextFormatService {

    public String compactName(String value) {
        return value == null ? "" : value.trim().replaceAll("\\s+", " ");
    }

    public String compactOrNull(String value) {
        String compact = compactName(value);
        return compact.isBlank() ? null : compact;
    }

    public String slug(String value, String fallbackPrefix) {
        String slug = Normalizer.normalize(compactName(value), Normalizer.Form.NFD)
            .replaceAll("\\p{M}", "")
            .toLowerCase(Locale.ROOT)
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("(^-|-$)", "");
        return slug.isBlank() ? fallbackPrefix + "-" + System.currentTimeMillis() : slug;
    }

    public List<String> commaList(String value) {
        if (value == null || value.isBlank()) {
            return List.of();
        }
        return Arrays.stream(value.split(","))
            .map(this::compactName)
            .filter(item -> !item.isBlank())
            .collect(java.util.stream.Collectors.toCollection(ArrayList::new));
    }
}
