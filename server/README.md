# Cinema Booking Server

Backend server cho hệ thống đặt vé xem phim sử dụng JSON Server.

## Cài đặt

```bash
npm install
```

## Chạy server

```bash
# Development mode với nodemon
npm run dev

# Production mode
npm start
```

Server sẽ chạy tại: http://localhost:3001

## API Endpoints

- **Movies**: `/api/movies`
- **Cinemas**: `/api/cinemas`
- **Showtimes**: `/api/showtimes`
- **Bookings**: `/api/bookings`
- **News**: `/api/news`
- **Promotions**: `/api/promotions`
- **Festivals**: `/api/festivals`
- **Users**: `/api/users`

## Custom Routes

- `GET /api/movies/search?q=keyword` - Tìm kiếm phim
- `GET /api/movies/cinema/:cinemaId` - Lấy phim theo rạp
- `POST /api/bookings/validate` - Validate booking trước khi đặt vé
