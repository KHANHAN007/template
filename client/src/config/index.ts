// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api',
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
};

// App Configuration
export const APP_CONFIG = {
  NAME: import.meta.env.VITE_APP_NAME || 'NCC Cinema',
  VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
  LOCALE: 'vi-VN',
  CURRENCY: 'VND',
};

// Pagination Configuration
export const PAGINATION_CONFIG = {
  DEFAULT_PAGE_SIZE: 12,
  PAGE_SIZE_OPTIONS: [12, 24, 36, 48],
};

// Date Format Configuration
export const DATE_FORMAT = {
  DISPLAY: 'DD/MM/YYYY',
  DISPLAY_WITH_TIME: 'DD/MM/YYYY HH:mm',
  API: 'YYYY-MM-DD',
  TIME: 'HH:mm',
};

// Theme Configuration
export const THEME_CONFIG = {
  PRIMARY_COLOR: '#e50914',
  SECONDARY_COLOR: '#221f1f',
  SUCCESS_COLOR: '#52c41a',
  WARNING_COLOR: '#faad14',
  ERROR_COLOR: '#f5222d',
  INFO_COLOR: '#1890ff',
};

// SEO Configuration
export const SEO_CONFIG = {
  DEFAULT_TITLE: 'NCC Cinema - Đặt vé xem phim trực tuyến',
  TITLE_TEMPLATE: '%s | NCC Cinema',
  DEFAULT_DESCRIPTION: 'Hệ thống đặt vé xem phim trực tuyến hàng đầu Việt Nam',
  KEYWORDS: 'đặt vé xem phim, rạp chiếu phim, cinema booking, phim chiếu rạp',
};

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_INFO: 'user_info',
  BOOKING_DRAFT: 'booking_draft',
  CART: 'cart',
  LANGUAGE: 'language',
  THEME: 'theme',
  FAVORITES: 'favorites',
};

// Route Paths
export const ROUTES = {
  HOME: '/',
  MOVIES: '/movies',
  MOVIE_DETAIL: '/movies/:id',
  CINEMAS: '/cinemas',
  SHOWTIMES: '/showtimes',
  NEWS: '/news',
  NEWS_DETAIL: '/news/:slug',
  PROMOTIONS: '/promotions',
  FESTIVALS: '/festivals',
  FESTIVAL_DETAIL: '/festivals/:slug',
  BOOKING: '/booking/:showtimeId',
  PAYMENT: '/payment',
  PAYMENT_SUCCESS: '/payment/success',
  TICKET_PRICE: '/ticket-price',
  LOGIN: '/login',
  REGISTER: '/register',
  PROFILE: '/profile',
  PROFILE_EDIT: '/profile/edit',
  MY_BOOKINGS: '/my-bookings',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_MOVIES: '/admin/movies',
  ADMIN_USERS: '/admin/users',
  ADMIN_BOOKINGS: '/admin/bookings',
  FORGOT_PASSWORD: '/forgot-password',
  ABOUT: '/about',
  CONTACT: '/contact',
};
