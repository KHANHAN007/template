-- Cinema Booking MySQL v2 - customized for current Spring Boot Thymeleaf project
-- Source adapted from CimemaBookingTemplate-master/cinema_booking_mysql_v2.sql
-- Removed unused modules: news, promotions, festivals, favorites, ticket_prices, seat_locks.
-- Added current mappings: theaters, theater_facilities, movie_genres, movie_cast_members, seats, booking_seat_details, showtime version.

DROP DATABASE IF EXISTS cinema_booking2;
CREATE DATABASE cinema_booking2 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cinema_booking2;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS booking_seat_details;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS seats;
DROP TABLE IF EXISTS showtimes;
DROP TABLE IF EXISTS banners;
DROP TABLE IF EXISTS movie_genres;
DROP TABLE IF EXISTS movie_cast_members;
DROP TABLE IF EXISTS ratings;
DROP TABLE IF EXISTS screens;
DROP TABLE IF EXISTS theater_facilities;
DROP TABLE IF EXISTS theaters;
DROP TABLE IF EXISTS movies;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS genres;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE genres (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description VARCHAR(1000),
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    phone VARCHAR(50),
    date_of_birth DATE,
    gender VARCHAR(50),
    role VARCHAR(50) NOT NULL DEFAULT 'ROLE_USER',
    membership_level VARCHAR(50) DEFAULT 'bronze',
    points INT DEFAULT 0,
    avatar_url VARCHAR(1000),
    status VARCHAR(50) DEFAULT 'ACTIVE',
    email_verified BIT DEFAULT b'1',
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE movies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    english_title VARCHAR(255),
    description VARCHAR(4000),
    director VARCHAR(255),
    duration INT,
    release_date DATE,
    age_rating VARCHAR(50),
    language VARCHAR(100),
    poster_url VARCHAR(1000),
    banner_url VARCHAR(1000),
    trailer_url VARCHAR(1000),
    status VARCHAR(50) DEFAULT 'now-showing',
    views INT DEFAULT 0,
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    INDEX idx_movies_status (status),
    INDEX idx_movies_release_date (release_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE movie_cast_members (
    movie_id BIGINT NOT NULL,
    cast_member VARCHAR(255),
    CONSTRAINT fk_movie_cast_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE movie_genres (
    movie_id BIGINT NOT NULL,
    genre_id BIGINT NOT NULL,
    PRIMARY KEY (movie_id, genre_id),
    CONSTRAINT fk_movie_genres_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
    CONSTRAINT fk_movie_genres_genre FOREIGN KEY (genre_id) REFERENCES genres(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE theaters (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address VARCHAR(1000) NOT NULL,
    city VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    latitude DOUBLE,
    longitude DOUBLE,
    status VARCHAR(50) DEFAULT 'active',
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    INDEX idx_theaters_city (city)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE theater_facilities (
    theater_id BIGINT NOT NULL,
    facility VARCHAR(255),
    CONSTRAINT fk_theater_facilities_theater FOREIGN KEY (theater_id) REFERENCES theaters(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE screens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    theater_id BIGINT,
    name VARCHAR(255) NOT NULL,
    screen_type VARCHAR(100),
    seat_rows INT,
    seats_per_row INT,
    total_seats INT,
    status VARCHAR(50) DEFAULT 'active',
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_screens_name UNIQUE (name),
    CONSTRAINT fk_screens_theater FOREIGN KEY (theater_id) REFERENCES theaters(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE showtimes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    movie_id BIGINT NOT NULL,
    theater_id BIGINT,
    screen_id BIGINT NOT NULL,
    show_date DATE NOT NULL,
    show_time TIME NOT NULL,
    start_time DATETIME(6),
    end_time DATETIME(6),
    real_end_time DATETIME(6),
    cleaning_time_minutes INT DEFAULT 15,
    format VARCHAR(50) DEFAULT '2D',
    language VARCHAR(100) DEFAULT 'Phụ đề Việt',
    price DECIMAL(10,2) DEFAULT 80000.00,
    available_seats INT,
    total_seats INT,
    status VARCHAR(50) DEFAULT 'active',
    version BIGINT NOT NULL DEFAULT 0,
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_showtimes_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
    CONSTRAINT fk_showtimes_theater FOREIGN KEY (theater_id) REFERENCES theaters(id) ON DELETE SET NULL,
    CONSTRAINT fk_showtimes_screen FOREIGN KEY (screen_id) REFERENCES screens(id) ON DELETE CASCADE,
    INDEX idx_showtimes_movie_date (movie_id, show_date),
    INDEX idx_showtimes_theater_date (theater_id, show_date),
    INDEX idx_showtimes_room_time (screen_id, start_time, real_end_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE seats (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    showtime_id BIGINT NOT NULL,
    seat_code VARCHAR(20) NOT NULL,
    row_label VARCHAR(5) NOT NULL,
    seat_number INT NOT NULL,
    type VARCHAR(30) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_seats_showtime_code UNIQUE (showtime_id, seat_code),
    CONSTRAINT fk_seats_showtime FOREIGN KEY (showtime_id) REFERENCES showtimes(id) ON DELETE CASCADE,
    INDEX idx_seats_showtime_status (showtime_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    showtime_id BIGINT NOT NULL,
    seats JSON NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(100),
    booking_status VARCHAR(50) DEFAULT 'pending',
    payment_status VARCHAR(50) DEFAULT 'pending',
    booking_date DATETIME(6),
    booking_code VARCHAR(255) UNIQUE,
    expiry_time DATETIME(6),
    is_used BIT DEFAULT b'0',
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_bookings_showtime FOREIGN KEY (showtime_id) REFERENCES showtimes(id) ON DELETE CASCADE,
    INDEX idx_bookings_user (user_id),
    UNIQUE INDEX idx_bookings_code (booking_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE booking_seat_details (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    showtime_id BIGINT NOT NULL,
    seat_id BIGINT NOT NULL,
    seat_code VARCHAR(20) NOT NULL,
    seat_type VARCHAR(30) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_booking_seat_details_showtime_code UNIQUE (showtime_id, seat_code),
    CONSTRAINT fk_booking_seat_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_booking_seat_showtime FOREIGN KEY (showtime_id) REFERENCES showtimes(id) ON DELETE CASCADE,
    CONSTRAINT fk_booking_seat_seat FOREIGN KEY (seat_id) REFERENCES seats(id) ON DELETE CASCADE,
    INDEX idx_booking_seat_details_booking (booking_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(100),
    transaction_id VARCHAR(255) UNIQUE,
    payment_status VARCHAR(50),
    payment_date DATETIME(6),
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE banners (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    type VARCHAR(50),
    title VARCHAR(255),
    image_url VARCHAR(1000),
    link VARCHAR(1000),
    movie_id BIGINT,
    display_order INT DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active',
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_banners_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE SET NULL,
    INDEX idx_banners_status_order (status, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE ratings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    movie_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    score INT,
    comment VARCHAR(2000),
    reviewed_at DATETIME(6),
    status VARCHAR(50) DEFAULT 'published',
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_ratings_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
    CONSTRAINT fk_ratings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_ratings_movie (movie_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO genres (id, name, slug, description) VALUES
(1, 'Drama', 'drama', 'Phim tâm lý, kịch tính'),
(2, 'Comedy', 'comedy', 'Phim hài'),
(3, 'Family', 'family', 'Phim gia đình'),
(4, 'Action', 'action', 'Phim hành động, kịch tính.'),
(5, 'Sci-Fi', 'sci-fi', 'Phim khoa học viễn tưởng'),
(6, 'Thriller', 'thriller', 'Phim ly kỳ, căng thẳng'),
(7, 'Horror', 'horror', 'Phim kinh dị'),
(8, 'Romance', 'romance', 'Phim tình cảm'),
(9, 'Adventure', 'adventure', 'Phim phiêu lưu'),
(10, 'Animation', 'animation', 'Phim hoạt hình'),
(11, 'Musical', 'musical', 'Musical and dance movies'),
(12, 'Fantasy', 'fantasy', 'Phim phép thuật'),
(13, 'Anime', 'anime', 'Phim hoạt hình Nhật Bản'),
(14, 'Hành Động', 'hanh-dong', 'Phim hành động kịch tính'),
(15, 'Hài Hước', 'hai-huoc', 'Phim hài vui nhộn'),
(16, 'Kinh Dị', 'kinh-di', 'Phim kinh dị gay cấn'),
(17, 'Tình Cảm', 'tinh-cam', 'Phim tình cảm lãng mạn'),
(18, 'Khoa Học Viễn Tưởng', 'khoa-hoc-vien-tuong', 'Phim sci-fi'),
(19, 'Phiêu Lưu', 'phieu-luu', 'Phim phiêu lưu mạo hiểm'),
(20, 'Tâm Lý', 'tam-ly', 'Phim tâm lý sâu sắc'),
(21, 'Hoạt Hình', 'hoat-hinh', 'Phim hoạt hình animation'),
(22, 'Gia Đình', 'gia-dinh', 'Phim dành cho gia đình'),
(23, 'Lịch Sử', 'lich-su', 'Phim lịch sử');

INSERT INTO users (id, username, email, password, full_name, phone, date_of_birth, gender, role, membership_level, points, status, email_verified) VALUES
(1, 'admin', 'admin@cinema.com', '$2a$12$KRH0gmXagfELEyog6w/3du0CitY5F0KrShoe1Vi5Y3ujOC9mxgY1C', 'Admin User', '0900000001', '1990-01-01', 'other', 'ROLE_ADMIN', 'gold', 500, 'ACTIVE', b'1'),
(2, 'staff', 'staff@cinema.com', '$2a$12$UswUN5WkniaiTqMp8NvTYOqwGcq3mvwY70AF4w6bg.pwkLfo.3qve', 'Cinema Staff', '0900000002', '1992-02-02', 'other', 'ROLE_STAFF', 'silver', 150, 'ACTIVE', b'1'),
(3, 'user', 'user@cinema.com', '$2a$12$JSO17LZBiwlPq14eGocOTuR3BY5l.YX98A7LFDl1koyraDgwL4ZAe', 'Regular User', '0900000003', '1998-05-15', 'female', 'ROLE_USER', 'bronze', 25, 'ACTIVE', b'1'),
(4, 'customer', 'customer@cinema.com', '$2a$12$VRNrynrL3Qyrba069iacxeqQ0KT54qO1rS2JXiOXsmBiGdAaLi84S', 'Demo Customer', '0900000004', '1997-08-10', 'female', 'ROLE_CUSTOMER', 'gold', 320, 'ACTIVE', b'1');

INSERT INTO movies (id, title, english_title, description, director, duration, release_date, age_rating, language, poster_url, banner_url, trailer_url, status, views) VALUES
(1, 'Tiểu yêu quái núi lãng lãng', 'Lang Lang Mountain Nobody', 'Bộ phim xoay quanh hành trình kỳ quái của bốn tiểu yêu thuộc tầng lớp thấp kém', 'Shui Yu, Han Dongqing', 118, DATE_SUB(CURDATE(), INTERVAL 19 DAY), '7.8', 'Vietnamese Dubbed', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/77b34d14a5f581d616c958962824e868.png', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/d866207ebfaa9922ade2dd77a2951171.jpg', 'https://youtu.be/7fKZJxQs11A', 'now-showing', 625),
(2, 'Anh Trai Say Xe', 'The First Ride', 'Sau 24 năm \\"nói miệng\\" mà chưa bao giờ làm được, bốn người bạn chí cốt Tae Jung, Do Jin, Yeon Min và Geum Bok cuối cùng cũng thực hiện ước mơ lớn nhất đời mình: một chuyến du lịch nước ngoài đầu tiên cùng nhau. Nhưng đời không như mơ, ngay ngày khởi hành, một \\"vị khách bí ẩn\\" tên Ok Shim bất ngờ nhập hội, kéo cả nhóm vào chuỗi tình huống dở khóc dở cười khiến chuyến đi trở thành… ký ức có 1-0-2.', 'Nam Dae-joong', 118, DATE_SUB(CURDATE(), INTERVAL 16 DAY), '6.9', 'Vietnamese Dubbed', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/e575d3956eda97c38b4319f22be7a4f9.png', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/0aafcdfdae29b49ad4c0505c4dc6b644.jpg', 'https://youtu.be/uB94gXmcxR4?si=XEtzm8Xdi0R7d-a7', 'now-showing', 3242),
(3, 'Wicked: Phần 2', 'Wicked: For Good', 'Chương cuối của câu chuyện bắt đầu khi Elphaba và Glinda đã xa cách, mỗi người đang sống với hậu quả từ những lựa chọn của riêng mình. Elphaba giờ đây bị cả xứ Oz xem như Phù thủy độc ác phương Tây, trong khi đó Glinda đã trở thành biểu tượng quyến rũ của Lòng tốt đối với toàn bộ xứ Oz. Và mọi thứ thay đổi khi một cô gái đến từ Kansas bất ngờ xuất hiện, khiến cuộc sống của xứ Oz bị đảo lộn. Glinda và Elphaba buộc phải cùng nhau đối mặt lần cuối, họ phải thật sự thấu hiểu nhau, bằng sự trung thực và đồng cảm, nếu muốn thay đổi chính mình và cả vận mệnh của xứ Oz. Liệu Elphaba và Glinda có thể vượt qua số phận đã được định sẵn để viết lại tương lai cho xứ sở phép màu này?', 'Jon M. Chu, Jack Ravenscroft, Joey Coughlin, Joe Barlow', 137, DATE_SUB(CURDATE(), INTERVAL 13 DAY), '7.0', 'Vietnamese Dubbed', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/2a1d5807f841cf43607764f5fcf1cb2a.png', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/6a2c58644e5ce38d5f87684e923c18f0.png', 'https://youtu.be/lZ4_nMbdlFQ?si=KmepQOJ4eoKj34bG', 'now-showing', 45167),
(4, 'Chainsaw Man - The Movie: Chương Reze', 'Chainsaw Man - The Movie: Reze Arc', 'Tiếp nối series anime chuyển thể đình đám, Chainsaw Man lần đầu tiên oanh tạc màn ảnh rộng trong một cuộc phiêu lưu hoành tráng, ngập tràn các phân cảnh hành động. Ở phần trước, ta đã biết Denji từng làm Thợ Săn Quỷ cho yakuza để trả món nợ của cha mẹ nhưng bị họ phản bội và trừ khử. Trong khoảnh khắc hấp hối, chú chó quỷ cưa máy Pochita (người bạn đồng hành trung thành của Denji) đã đưa ra một khế ước, cứu sống cậu và hợp thể cùng cậu. Từ đó, một Quỷ Cưa bất khả chiến bại ra đời. Giờ đây ở Chainsaw Man – The Movie: Chương Reze, trong cuộc chiến tàn khốc giữa quỷ dữ, thợ săn quỷ và những kẻ thù trong bóng tối, một cô gái bí ẩn tên Reze xuất hiện trong thế giới của Denji. Denji buộc phải đối mặt với trận chiến sinh tử khốc liệt nhất của mình, một trận chiến được tiếp sức bởi tình yêu trong một thế giới nơi mọi người phải sinh tồn mà không biết bất kỳ luật lệ nào.', 'Sota Shigetsugu, Masato Nakazono, Tatsuya Yoshihara', 100, DATE_SUB(CURDATE(), INTERVAL 10 DAY), '8.4', 'Vietnamese Dubbed', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/b6d8369187549b362c408e5aa7be7734.png', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/eb306939fa7568010872341d862118f1.jpg', 'https://youtu.be/9JTsXUMA6eg?si=qXx0zyknTYYAskq-', 'now-showing', 4813),
(5, 'Thị Trưởng Kingstown', 'Mayor of Kingstown', 'Tại một thị trấn nhỏ ở Michigan, nơi kinh doanh nhà tù là ngành phát đạt duy nhất, gia đình McClusky là những người môi giới quyền lực giữa cảnh sát, tội phạm, tù nhân, cai ngục và chính trị gia trong một thành phố hoàn toàn phụ thuộc vào nhà tù và những tù nhân mà họ giam giữ.', 'Taylor Sheridan, Hugh Dillon', 120, DATE_SUB(CURDATE(), INTERVAL 7 DAY), '8.4', 'Vietnamese Dubbed', 'https://static.nutscdn.com/vimg/300-0/316e4b9b9a31947f7d1da2663283ec32.jpg', 'https://static.nutscdn.com/vimg/1920-0/3a69d9923a9b9c8f005a562662fab2db.webp', 'https://youtu.be/VkQzvwxOp0s?si=7L-LM6TJqXjF5Od1', 'now-showing', 555),
(6, 'Nòng Súng: Hang Ổ của Sói', 'Muzzle: City of Wolves', 'Jake Rosser sống yên ổn cùng gia đình và chú chó nghiệp vụ đã nghỉ hưu. Khi một băng nhóm tấn công họ, anh hợp tác với Argos, đối tác K-9 mới, để truy đuổi bọn tội phạm và bảo vệ gia đình.', 'John Stalberg Jr', 93, DATE_SUB(CURDATE(), INTERVAL 4 DAY), '5.2', 'Vietnamese Dubbed', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/d0e526e09711fa9095115b4759bff515.webp', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/35fdc898dbafe4b29879cdda0437913f.png', 'https://www.youtube.com/watch?v=pmwhUan8QL8', 'now-showing', 4535),
(7, 'Jay Kelly', 'Jay Kelly', 'Trong bộ phim đến từ ứng viên giải Oscar Noah Baumbach, ngôi sao điện ảnh Jay Kelly đối mặt với quá khứ và hiện tại trên hành trình đi khắp châu Âu cùng người quản lý tận tụy.', 'Noah Baumbach, Andy Madden', 133, DATE_ADD(CURDATE(), INTERVAL 7 DAY), '7.8', 'Vietnamese Dubbed', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/36bef889782da97e1c874cf21bf356e3.png', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/85c7ec6ffa7c79f256d8ab49911d6006.png', 'https://www.youtube.com/watch?v=I8GbcVkqZwQ', 'coming-soon', 4534),
(8, 'Kỳ An Nghỉ', 'Keeper', 'Liz và Malcolm quyết định kỷ niệm ngày đặc biệt của họ tại căn cabin hẻo lánh giữa rừng sâu, nơi thuộc về Malcolm. Khung cảnh yên tĩnh ban đầu mang lại cảm giác bình yên và lãng mạn, cho đến khi Malcolm nhận cuộc gọi khẩn và buộc phải quay lại thành phố, để Liz ở lại một mình. Khi màn đêm buông xuống, những âm thanh kỳ lạ vang lên từ trong bóng tối, và Liz cảm nhận có một thứ gì đó đang dõi theo mình. Một thực thể tà ác dần lộ diện, kéo cô vào chuỗi bí mật kinh hoàng bị chôn vùi trong lịch sử của căn cabin. Ranh giới giữa thực và ảo trở nên mờ nhạt, và Liz phải chiến đấu để sống sót, cũng như khám phá lời nguyền ám ảnh nơi này suốt bao năm qua.', 'Jason Yeung, Bria Rose Wilk, Osgood Perkins, Adam McCarthy', 96, DATE_ADD(CURDATE(), INTERVAL 14 DAY), '6.3', 'Vietnamese Dubbed', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/002654791b3a0054fd5f8c4e66def3df.png', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/67aac592636c914943252ce89bdf599b.png', 'https://www.youtube.com/watch?v=smt9j8-xXGk', 'coming-soon', 4645),
(10, 'Giấc Mơ Xe Lửa', 'Train Dreams', 'Một phu đốn gỗ có cuộc đời thanh tao và bình dị khi anh trải qua tình yêu và mất mát trong thời đại có nhiều thay đổi to lớn ở nước Mỹ đầu thế kỷ 20.', 'Cédric Chabloz, Clint Bentley, Cameron H. Price', 100, DATE_ADD(CURDATE(), INTERVAL 21 DAY), '5.0', 'Vietnamese Dubbed', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/5cdb1c41b1d14c375f1fd5b42601e0f3.png', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/500271c736618dd3c06ea18770c72894.png', 'https://www.youtube.com/watch?v=sj4v0hpCQ80', 'coming-soon', 7886),
(11, 'Mặt Trời Treo Giữa Bầu Trời', 'The Sun Rises on Us All', 'Mặt Trời Treo Giữa Bầu Trời kể về cuộc tái ngộ sau bảy năm xa cách giữa Mỹ Vân (Tân Chỉ Lôi) và mối tình đầu Bảo Thụ (Trương Tụng Văn). Lần gặp gỡ này diễn ra trong bối cảnh éo le: Mỹ Vân đang mang thai, còn Bảo Thụ vừa mãn hạn tù và mang trong mình căn bệnh ung thư. Từ đó, phim khơi dậy những xung đột, khát vọng tha thứ và sự mong manh của tình yêu. Ngoài ra, tác phẩm cũng phác họa bức tranh đô thị Trung Quốc đương đại, nơi con người dễ trở nên lạc lõng giữa đám đông hối hả, còn những mối quan hệ tưởng chừng bền chặt cũng có thể tan vỡ và để lại khoảng trống khó lấp đầy.', 'Cai Shangjun', 95, DATE_ADD(CURDATE(), INTERVAL 28 DAY), '9.2', 'Vietnamese Dubbed', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/6ad99f91f2d13bd45ba5bf355470cf65.png', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/3ff3c5c1b437feb24e474fddc33e9d55.png', 'https://www.youtube.com/watch?v=7xDjGeF-sCQ', 'coming-soon', 1235),
(12, 'Cuộc Phiêu Lưu Trong Giấc Mộng', 'In Your Dreams', 'Bộ đôi chị gái và em trai nọ phiêu lưu khắp vùng đất siêu quái đản trong mơ để thỉnh cầu Người Cát ban cho họ một gia đình hoàn hảo.', 'Erik Benson, Alex Woo', 123, DATE_SUB(CURDATE(), INTERVAL 60 DAY), '8.1', 'Vietnamese Dubbed', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/movies/1765962389415-cvadds.png', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/b099624e61dae8b8f25c3d29016cbb16.png', 'https://www.youtube.com/watch?v=P1adPp82q1k', 'ended', 77578),
(16, 'Kẻ Đâm Lén: Đánh Thức Người Chết', 'Wake Up Dead Man: A Knives Out Mystery', 'Thám tử Benoit Blanc bắt tay với vị linh mục trẻ nhiệt huyết để điều tra một tội ác hoàn toàn bất khả thi tại nhà thờ ở thị trấn nhỏ có quá khứ đen tối.', 'Rian Johnson, Matthew Sharp, Nicholas White', 145, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'T16', 'Vietnamese Dubbed', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/movies/1765940835240-u8js3b.png', 'https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/movies/1765940826988-badbp9.png', 'https://youtu.be/eHM1K1JByBI?si=7ESyz5Unvz5giNDJ', 'now-showing', 0);

INSERT INTO movie_cast_members (movie_id, cast_member) VALUES
(1, 'Chen Ziping'),
(1, 'Lu Yang'),
(1, 'Dong Wenliang'),
(1, 'Cong Liu'),
(1, 'Lin Qiang'),
(1, 'Zhang Wentian'),
(1, 'Meng Li'),
(1, 'Chen Zhe'),
(2, 'Kang Ha-neul'),
(2, 'Kim Young-kwang'),
(2, 'Cha Eun-woo'),
(2, 'Kang Yeong-seok'),
(2, 'Han Seon-hwa'),
(3, 'Cynthia Erivo'),
(3, 'Ariana Grande'),
(3, 'Jeff Goldblum'),
(3, 'Michelle Yeoh'),
(3, 'Jonathan Bailey'),
(3, 'Ethan Slater'),
(3, 'Colman Domingo'),
(4, 'Kikunosuke Toya'),
(5, 'Jeremy Renner'),
(5, 'Hugh Dillon'),
(5, 'Tobi Bamtefa'),
(5, 'Taylor Handley'),
(5, 'Emma Laird'),
(5, 'Derek Webster'),
(5, 'Hamish Allan-Headley'),
(5, 'Nishi Munshi'),
(6, 'Aaron Eckhart'),
(6, 'Tanya van Graan'),
(6, 'Karl Thaning'),
(6, 'Dean Goldblum'),
(6, 'Dominique Maher'),
(6, 'Grant Ross'),
(6, 'Adrian Collins'),
(6, 'Jessica Stanley'),
(7, 'George Clooney'),
(7, 'Adam Sandler'),
(7, 'Laura Dern'),
(7, 'Billy Crudup'),
(7, 'Greta Gerwig'),
(7, 'Jim Broadbent'),
(7, 'Patrick Wilson'),
(7, 'Riley Keough'),
(8, 'Tatiana Maslany'),
(8, 'Rossif Sutherland'),
(8, 'Birkett Turton'),
(8, 'Eden Weiss'),
(8, 'Cassandra Ebner'),
(8, 'Tess Degenstein'),
(8, 'Erin Boyes'),
(8, 'Gina Vultaggio'),
(10, 'Joel Edgerton'),
(10, 'Felicity Jones'),
(10, 'Kerry Condon'),
(10, 'Paul Schneider Clifton Collins'),
(10, 'Jr. Will Patton'),
(10, 'Alfred Hsing'),
(10, 'John Diehl'),
(11, 'Xin Zhilei'),
(11, 'Zhang Songwen'),
(11, 'William Feng'),
(11, 'Xue Yuanyuan'),
(11, 'Qiao Linkai'),
(11, 'Yi Xinyun'),
(11, 'Ye Peishi'),
(11, 'Shan Baozhong'),
(12, 'Jolie Hoang-Rappaport'),
(12, 'Elias Janssen'),
(12, 'Simu Liu'),
(12, 'Craig Robinson'),
(12, 'Cristin Milioti'),
(12, 'Gia Carides'),
(12, 'Omid Djalili'),
(12, 'SungWon Cho'),
(16, 'Daniel Craig'),
(16, 'Josh O\'Connor'),
(16, 'Glenn Close'),
(16, 'Josh Brolin'),
(16, 'Mila Kunis'),
(16, 'Jeremy Renner'),
(16, 'Kerry Washington'),
(16, 'Andrew Scott');

INSERT INTO movie_genres (movie_id, genre_id) VALUES
(1, 2),
(1, 5),
(1, 10),
(2, 1),
(2, 8),
(2, 9),
(3, 12),
(3, 9),
(3, 5),
(4, 10),
(4, 13),
(4, 5),
(4, 8),
(5, 4),
(5, 6),
(6, 4),
(6, 6),
(6, 9),
(7, 2),
(7, 3),
(7, 9),
(8, 6),
(8, 7),
(8, 16),
(10, 3),
(10, 20),
(11, 8),
(11, 17),
(11, 20),
(12, 2),
(12, 3),
(12, 5),
(12, 9),
(16, 15),
(16, 19),
(16, 6);

INSERT INTO theaters (id, name, address, city, phone, latitude, longitude, status) VALUES
(1, 'Kitty Cinema Láng Hạ', '87 Láng Hạ, Ba Đình', 'Hà Nội', '02435142778', 21.0170, 105.8150, 'active'),
(2, 'Kitty Cinema Royal City', '72A Nguyễn Trãi, Thanh Xuân', 'Hà Nội', '02439998888', 20.9960, 105.8158, 'active'),
(3, 'Kitty Cinema Landmark', '720A Điện Biên Phủ, Bình Thạnh', 'TP. Hồ Chí Minh', '02839996666', 10.7950, 106.7218, 'active');

INSERT INTO theater_facilities (theater_id, facility) VALUES
(1, 'Dolby Atmos'), (1, 'Ghế đôi'), (1, 'Bãi đỗ xe'),
(2, 'IMAX'), (2, 'Quầy đồ ăn'), (2, 'Phòng chờ'),
(3, '4DX'), (3, 'Ghế VIP'), (3, 'Thanh toán online');

INSERT INTO screens (id, theater_id, name, screen_type, seat_rows, seats_per_row, total_seats, status) VALUES
(1, 1, 'Room 1', 'Standard', 8, 10, 80, 'active'),
(2, 1, 'Room 2', 'IMAX', 8, 10, 80, 'active'),
(3, 2, 'Room 3', 'Premium', 8, 10, 80, 'active'),
(4, 3, 'Room 4', '4DX', 8, 10, 80, 'active');

INSERT INTO showtimes (id, movie_id, theater_id, screen_id, show_date, show_time, start_time, end_time, real_end_time, cleaning_time_minutes, format, language, price, available_seats, total_seats, status, version) VALUES
(1, 1, 1, 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '10:00:00', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 1 DAY), '10:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 1 DAY), '11:58:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 1 DAY), '12:13:00'), 15, '2D', 'Lồng tiếng Việt', 80000.00, 78, 80, 'active', 0),
(2, 1, 1, 2, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '14:30:00', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 1 DAY), '14:30:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 1 DAY), '16:28:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 1 DAY), '16:43:00'), 15, 'IMAX', 'Lồng tiếng Việt', 95000.00, 80, 80, 'active', 0),
(3, 2, 1, 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '18:30:00', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 1 DAY), '18:30:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 1 DAY), '20:28:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 1 DAY), '20:43:00'), 15, '2D', 'Phụ đề Việt', 85000.00, 80, 80, 'active', 0),
(4, 3, 2, 3, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '19:00:00', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 2 DAY), '19:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 2 DAY), '21:17:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 2 DAY), '21:32:00'), 15, '2D', 'Phụ đề Việt', 90000.00, 80, 80, 'active', 0),
(5, 4, 3, 4, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '20:00:00', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 2 DAY), '20:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 2 DAY), '21:40:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 2 DAY), '21:55:00'), 15, '4DX', 'Lồng tiếng Việt', 110000.00, 80, 80, 'active', 0),
(6, 5, 2, 3, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '15:00:00', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 3 DAY), '15:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 3 DAY), '17:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 3 DAY), '17:15:00'), 15, '2D', 'Phụ đề Việt', 85000.00, 80, 80, 'active', 0);

CREATE TEMPORARY TABLE seed_rows (row_label VARCHAR(5) NOT NULL);
CREATE TEMPORARY TABLE seed_numbers (seat_number INT NOT NULL);

INSERT INTO seed_rows (row_label) VALUES ('A'), ('B'), ('C'), ('D'), ('E'), ('F'), ('G'), ('H');
INSERT INTO seed_numbers (seat_number) VALUES (1), (2), (3), (4), (5), (6), (7), (8), (9), (10);

INSERT INTO seats (showtime_id, seat_code, row_label, seat_number, type, price, status)
SELECT s.id,
       CONCAT(r.row_label, n.seat_number),
       r.row_label,
       n.seat_number,
       CASE WHEN n.seat_number >= 8 THEN 'VIP' ELSE 'STANDARD' END,
       CASE WHEN n.seat_number >= 8 THEN s.price * 1.5 ELSE s.price END,
       CASE WHEN s.id = 1 AND CONCAT(r.row_label, n.seat_number) IN ('A1', 'A2') THEN 'BOOKED' ELSE 'AVAILABLE' END
FROM showtimes s
CROSS JOIN seed_rows r
CROSS JOIN seed_numbers n;

DROP TEMPORARY TABLE seed_rows;
DROP TEMPORARY TABLE seed_numbers;

INSERT INTO bookings (id, user_id, showtime_id, seats, total_price, payment_method, booking_status, payment_status, booking_date, booking_code, expiry_time, is_used) VALUES
(1, 4, 1, JSON_ARRAY('A1', 'A2'), 160000.00, 'cash', 'confirmed', 'completed', NOW(), 'SEED-BK-001', DATE_ADD(NOW(), INTERVAL 5 MINUTE), b'0');

INSERT INTO booking_seat_details (booking_id, showtime_id, seat_id, seat_code, seat_type, price)
SELECT 1, 1, id, seat_code, type, price
FROM seats
WHERE showtime_id = 1 AND seat_code IN ('A1', 'A2');

INSERT INTO payments (id, booking_id, amount, payment_method, transaction_id, payment_status, payment_date) VALUES
(1, 1, 160000.00, 'cash', 'TXN-SEED-BK-001', 'completed', NOW());

INSERT INTO banners (id, type, title, image_url, link, movie_id, display_order, status) VALUES
(1, 'movie', 'Tiểu yêu quái núi lãng lãng', NULL, NULL, 1, 1, 'active'),
(2, 'movie', 'Anh Trai Say Xe', NULL, NULL, 2, 2, 'active'),
(3, 'movie', 'Wicked: Phần 2', NULL, NULL, 3, 3, 'active'),
(4, 'movie', 'Chainsaw Man - The Movie: Chương Reze', NULL, NULL, 4, 4, 'active'),
(5, 'movie', 'Thị Trưởng Kingstown', NULL, NULL, 5, 5, 'active'),
(6, 'movie', 'Nòng Súng: Hang Ổ của Sói', NULL, NULL, 6, 6, 'active'),
(7, 'movie', 'Jay Kelly', NULL, NULL, 7, 7, 'active'),
(8, 'movie', 'Kỳ An Nghỉ', NULL, NULL, 8, 8, 'active'),
(9, 'movie', 'Giấc Mơ Xe Lửa', NULL, NULL, 10, 9, 'active');

INSERT INTO ratings (movie_id, user_id, score, comment, reviewed_at, status) VALUES
(1, 4, 5, 'Phim dễ thương, màu sắc đẹp và rất hợp theme Kitty Cinema.', NOW(), 'published'),
(2, 3, 4, 'Câu chuyện vui, nhẹ nhàng, phù hợp xem cuối tuần.', NOW(), 'published'),
(3, 4, 5, 'Âm nhạc và hình ảnh rất cuốn.', NOW(), 'published');

SET FOREIGN_KEY_CHECKS = 1;
