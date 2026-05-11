# Cinema Booking Client

Frontend cho hệ thống đặt vé xem phim sử dụng React + TypeScript + Vite + Ant Design.

## Công nghệ sử dụng

- **React 18**: Thư viện UI
- **TypeScript**: Type-safe JavaScript
- **Vite**: Build tool
- **Ant Design**: UI Framework
- **React Router**: Routing
- **Axios**: HTTP Client
- **Zustand**: State Management
- **React Query**: Data fetching & caching
- **Day.js**: Date manipulation

## Cấu trúc dự án

```
client/
├── public/              # Static assets
├── src/
│   ├── assets/         # Images, fonts, etc.
│   ├── components/     # Reusable components
│   │   ├── Layout/    # Layout components
│   │   └── Movie/     # Movie components
│   ├── config/        # App configuration
│   ├── constants/     # Constants & enums
│   ├── hooks/         # Custom hooks
│   ├── pages/         # Page components
│   │   ├── HomePage/
│   │   ├── MovieDetailPage/
│   │   ├── BookingPage/
│   │   └── ...
│   ├── services/      # API services
│   │   ├── axios.js  # Axios configuration
│   │   └── api.js    # API endpoints
│   ├── store/         # Zustand stores
│   ├── utils/         # Utility functions
│   ├── App.jsx        # Main App component
│   └── main.jsx       # Entry point
├── .env               # Environment variables
├── vite.config.js     # Vite configuration
└── package.json
```

## Cài đặt

```bash
npm install
```

## Chạy development

```bash
npm run dev
```

Ứng dụng sẽ chạy tại: http://localhost:3000

## Build production

```bash
npm run build
```

## Các tính năng chính

### 1. Trang chủ (Homepage)

- Hero banner với carousel
- Danh sách phim đang chiếu
- Danh sách phim sắp chiếu
- Khuyến mãi hot
- Tin tức & sự kiện

### 2. Chi tiết phim (Movie Detail)

- Thông tin chi tiết phim
- Trailer
- Chọn rạp và suất chiếu
- Đặt vé

### 3. Đặt vé (Booking)

- Chọn ghế ngồi (Standard, VIP, Couple)
- Xem thông tin đặt vé
- Tính tổng tiền tự động

### 4. Thanh toán (Payment)

- Chọn phương thức thanh toán
- Xác nhận đơn hàng
- Hoàn thành đặt vé

### 5. Tính năng khác

- Tìm kiếm phim
- Lọc theo rạp, ngày chiếu
- Quản lý tài khoản
- Lịch sử đặt vé

## Environment Variables

```env
VITE_API_BASE_URL=http://localhost:3001/api
VITE_APP_NAME=NCC Cinema
VITE_APP_VERSION=1.0.0
```

## API Integration

Tất cả API calls được thực hiện qua Axios với:

- Automatic token injection
- Request/Response interceptors
- Error handling
- Retry logic
- Loading states

## State Management

### Zustand Stores:

- **authStore**: Quản lý authentication
- **bookingStore**: Quản lý trạng thái đặt vé
- **uiStore**: Quản lý UI state

## Styling

- Ant Design theme customization
- Dark mode by default
- Custom CSS cho từng component
- Responsive design cho mobile, tablet, desktop

## Best Practices

1. **Component Structure**: Functional components với hooks
2. **Code Organization**: Feature-based folder structure
3. **API Calls**: Centralized trong services/api.js
4. **Error Handling**: Consistent error messages
5. **Loading States**: Loading indicators cho async operations
6. **Responsive**: Mobile-first approach
7. **Performance**: Code splitting, lazy loading

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
