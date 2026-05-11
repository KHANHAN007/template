package com.cinema.booking.service;

import com.cinema.booking.config.UploadProperties;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class MediaStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp", "gif");

    private final Path uploadRoot;

    public MediaStorageService(UploadProperties uploadProperties) {
        this.uploadRoot = Path.of(uploadProperties.getDir()).toAbsolutePath().normalize();
    }

    public String storeMovieImage(MultipartFile file, String prefix) {
        return storeImage(file, "movies", prefix, prefix + "File");
    }

    public String storeBannerImage(MultipartFile file) {
        return storeImage(file, "banners", "banner", "imageFile");
    }

    private String storeImage(MultipartFile file, String folder, String prefix, String field) {
        if (file == null || file.isEmpty()) {
            return null;
        }
        String extension = extension(file.getOriginalFilename(), field);
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new FormValidationException(field, "Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc GIF");
        }

        Path targetDir = uploadRoot.resolve(folder).normalize();
        String filename = prefix + "-" + UUID.randomUUID() + "." + extension;
        Path target = targetDir.resolve(filename).normalize();
        try {
            Files.createDirectories(targetDir);
            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, target, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException ex) {
            throw new FormValidationException(field, "Không thể lưu file ảnh");
        }
        return "/uploads/" + folder + "/" + filename;
    }

    private String extension(String filename, String field) {
        if (filename == null || !filename.contains(".")) {
            throw new FormValidationException(field, "File ảnh không hợp lệ");
        }
        return filename.substring(filename.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
    }
}
