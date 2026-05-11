import axiosInstance from './axios';
import type { AxiosResponse } from 'axios';
import type {
  Movie,
  Theater,

  Screen,
  Genre,
  TicketPrice,
  Showtime,
  Booking,
  Seat,
  SeatsResponse,
  News,
  Promotion,
  Festival,
  User,
  Payment,
  Rating,
  FilterParams,
} from '../types';

// Genres API
export const genresApi = {
  getAll: (): Promise<AxiosResponse<Genre[]>> =>
    axiosInstance.get('/genres'),
  getById: (id: number): Promise<AxiosResponse<Genre>> =>
    axiosInstance.get(`/genres/${id}`),
};

// Movies API
export const moviesApi = {
  getAll: (params?: FilterParams): Promise<AxiosResponse<Movie[]>> =>
    axiosInstance.get('/movies', { params }),
  getById: (id: number): Promise<AxiosResponse<Movie>> =>
    axiosInstance.get(`/movies/${id}`),
  create: (data: Partial<Movie>): Promise<AxiosResponse<Movie>> =>
    axiosInstance.post('/movies', data),
  update: (id: number, data: Partial<Movie>): Promise<AxiosResponse<Movie>> =>
    axiosInstance.patch(`/movies/${id}`, data),
  delete: (id: number): Promise<AxiosResponse<void>> =>
    axiosInstance.delete(`/movies/${id}`),
  search: (query: string): Promise<AxiosResponse<Movie[]>> =>
    axiosInstance.get('/movies/search', { params: { q: query } }),
  getByTheater: (theaterId: number): Promise<AxiosResponse<Movie[]>> =>
    axiosInstance.get(`/movies/theater/${theaterId}`),
  getNowShowing: (): Promise<AxiosResponse<Movie[]>> =>
    axiosInstance.get('/movies', { params: { status: 'now-showing' } }),
  getComingSoon: (): Promise<AxiosResponse<Movie[]>> =>
    axiosInstance.get('/movies', { params: { status: 'coming-soon' } }),
};

// Theaters API
export const theatersApi = {
  getAll: (params?: FilterParams): Promise<AxiosResponse<Theater[]>> =>
    axiosInstance.get('/theaters', { params }),
  getById: (id: number): Promise<AxiosResponse<Theater>> =>
    axiosInstance.get(`/theaters/${id}`),
  getByCity: (city: string): Promise<AxiosResponse<Theater[]>> =>
    axiosInstance.get('/theaters', { params: { city } }),
  create: (data: Partial<Theater>): Promise<AxiosResponse<Theater>> =>
    axiosInstance.post('/theaters', data),
  update: (id: number, data: Partial<Theater>): Promise<AxiosResponse<Theater>> =>
    axiosInstance.patch(`/theaters/${id}`, data),
  delete: (id: number): Promise<AxiosResponse<void>> =>
    axiosInstance.delete(`/theaters/${id}`),
};

// Screens API
export const screensApi = {
  getAll: (params?: FilterParams): Promise<AxiosResponse<Screen[]>> =>
    axiosInstance.get('/screens', { params }),
  getById: (id: number): Promise<AxiosResponse<Screen>> =>
    axiosInstance.get(`/screens/${id}`),
  getByTheater: (theaterId: number): Promise<AxiosResponse<Screen[]>> =>
    axiosInstance.get('/screens', { params: { theaterId } }),
};

// Ticket Prices API
export const ticketPricesApi = {
  getAll: (): Promise<AxiosResponse<TicketPrice[]>> =>
    axiosInstance.get('/ticket_prices'),
  getPrice: (params: { seatType: string; dayType: string; screenType: string }): Promise<AxiosResponse<TicketPrice[]>> =>
    axiosInstance.get('/ticket_prices', { params }),
};

// Showtimes API
export const showtimesApi = {
  getAll: (params?: FilterParams): Promise<AxiosResponse<Showtime[]>> =>
    axiosInstance.get('/showtimes', { params }),
  getById: (id: number): Promise<AxiosResponse<Showtime>> =>
    axiosInstance.get(`/showtimes/${id}`),
  getByMovie: (movieId: number, params?: FilterParams): Promise<AxiosResponse<Showtime[]>> =>
    axiosInstance.get(`/showtimes/movie/${movieId}`, { params }),
  getByTheater: (theaterId: number, params?: FilterParams): Promise<AxiosResponse<Showtime[]>> =>
    axiosInstance.get('/showtimes', { params: { theaterId, ...params } }),
  getByMovieAndTheater: (movieId: number, theaterId: number, params?: FilterParams): Promise<AxiosResponse<Showtime[]>> =>
    axiosInstance.get('/showtimes', { params: { movieId, theaterId, ...params } }),
  create: (data: Partial<Showtime>): Promise<AxiosResponse<Showtime>> =>
    axiosInstance.post('/showtimes', data),
  update: (id: number, data: Partial<Showtime>): Promise<AxiosResponse<Showtime>> =>
    axiosInstance.patch(`/showtimes/${id}`, data),
  delete: (id: number): Promise<AxiosResponse<void>> =>
    axiosInstance.delete(`/showtimes/${id}`),
};

// Seats API
export const seatsApi = {
  getByShowtime: (showtimeId: number): Promise<AxiosResponse<SeatsResponse>> =>
    axiosInstance.get(`/seats/showtime/${showtimeId}`),
  getAvailable: (showtimeId: number): Promise<AxiosResponse<Seat[]>> =>
    axiosInstance.get('/seats', { params: { showtimeId, status: 'available' } }),
};

// Bookings API
export const bookingsApi = {
  getAll: (params?: FilterParams): Promise<AxiosResponse<Booking[]>> =>
    axiosInstance.get('/bookings', { params }),
  getById: (id: number): Promise<AxiosResponse<Booking>> =>
    axiosInstance.get(`/bookings/${id}`),
  getByUser: (userId: number): Promise<AxiosResponse<Booking[]>> =>
    axiosInstance.get('/bookings', { params: { userId } }),
  create: (data: Partial<Booking>): Promise<AxiosResponse<Booking>> =>
    axiosInstance.post('/bookings', data),
  update: (id: number, data: Partial<Booking>): Promise<AxiosResponse<Booking>> =>
    axiosInstance.patch(`/bookings/${id}`, data),
  cancel: (id: number): Promise<AxiosResponse<Booking>> =>
    axiosInstance.patch(`/bookings/${id}`, { bookingStatus: 'cancelled' }),
  validate: (data: { showtimeId: number; seatIds: string[] }): Promise<AxiosResponse<{ valid: boolean; message: string; availableSeats?: number; unavailableSeats?: string[] }>> =>
    axiosInstance.post('/bookings/validate', data),
};

// News API
export const newsApi = {
  getAll: (params?: FilterParams): Promise<AxiosResponse<News[]>> =>
    axiosInstance.get('/news', { params }),
  getById: (id: number): Promise<AxiosResponse<News>> =>
    axiosInstance.get(`/news/${id}`),
  getBySlug: async (slug: string): Promise<News> => {
    const res = await axiosInstance.get<News[]>('/news', { params: { slug } });
    return res.data[0];
  },
  getByCategory: (category: string): Promise<AxiosResponse<News[]>> =>
    axiosInstance.get('/news', { params: { category } }),
  getLatest: (limit: number = 6): Promise<AxiosResponse<News[]>> =>
    axiosInstance.get('/news', { params: { _sort: 'publishDate', _order: 'desc', _limit: limit } }),
};

// Promotions API
export const promotionsApi = {
  getAll: (params?: FilterParams): Promise<AxiosResponse<Promotion[]>> =>
    axiosInstance.get('/promotions', { params }),
  getById: (id: number): Promise<AxiosResponse<Promotion>> =>
    axiosInstance.get(`/promotions/${id}`),
  getActive: (): Promise<AxiosResponse<Promotion[]>> =>
    axiosInstance.get('/promotions', { params: { status: 'active' } }),
};

// Festivals API
export const festivalsApi = {
  getAll: (params?: FilterParams): Promise<AxiosResponse<Festival[]>> =>
    axiosInstance.get('/festivals', { params }),
  getById: (id: number): Promise<AxiosResponse<Festival>> =>
    axiosInstance.get(`/festivals/${id}`),
  getBySlug: async (slug: string): Promise<Festival> => {
    const res = await axiosInstance.get<Festival[]>('/festivals', { params: { slug } });
    return res.data[0];
  },
  getUpcoming: (): Promise<AxiosResponse<Festival[]>> =>
    axiosInstance.get('/festivals', { params: { status: 'upcoming' } }),
  getOngoing: (): Promise<AxiosResponse<Festival[]>> =>
    axiosInstance.get('/festivals', { params: { status: 'ongoing' } }),
};

// Users API
export const usersApi = {
  getById: (id: number): Promise<AxiosResponse<User>> =>
    axiosInstance.get(`/users/${id}`),
  update: (id: number, data: Partial<User>): Promise<AxiosResponse<User>> =>
    axiosInstance.patch(`/users/${id}`, data),
  getProfile: (): Promise<AxiosResponse<User>> =>
    axiosInstance.get('/users/profile'),
};

// Payments API
export const paymentsApi = {
  create: (data: Partial<Payment>): Promise<AxiosResponse<Payment>> =>
    axiosInstance.post('/payments', data),
  getById: (id: number): Promise<AxiosResponse<Payment>> =>
    axiosInstance.get(`/payments/${id}`),
  getByBooking: (bookingId: number): Promise<AxiosResponse<Payment[]>> =>
    axiosInstance.get('/payments', { params: { bookingId } }),
};

// Auth API (Mock)
export const authApi = {
  login: (credentials: { email: string; password: string }): Promise<AxiosResponse<{ user: User; token: string }>> =>
    axiosInstance.post('/auth/login', credentials),
  register: (data: Partial<User>): Promise<AxiosResponse<{ user: User; token: string }>> =>
    axiosInstance.post('/auth/register', data),
  logout: (): Promise<AxiosResponse<void>> =>
    axiosInstance.post('/auth/logout'),
  refreshToken: (): Promise<AxiosResponse<{ token: string }>> =>
    axiosInstance.post('/auth/refresh-token'),
  verifyEmail: (data: { email: string; otp: string }): Promise<AxiosResponse<{ message: string }>> =>
    axiosInstance.post('/auth/verify-email', data),
  resendOTP: (data: { email: string }): Promise<AxiosResponse<{ message: string }>> =>
    axiosInstance.post('/auth/resend-otp', data),
  forgotPassword: (data: { email: string }): Promise<AxiosResponse<{ message: string }>> =>
    axiosInstance.post('/auth/forgot-password', data),
  resetPassword: (data: { token: string; password: string }): Promise<AxiosResponse<{ message: string }>> =>
    axiosInstance.post('/auth/reset-password', data),
};

// Ratings API
export const ratingsApi = {
  getAll: (params?: FilterParams): Promise<AxiosResponse<Rating[]>> =>
    axiosInstance.get('/ratings', { params }),
  getById: (id: number): Promise<AxiosResponse<Rating>> =>
    axiosInstance.get(`/ratings/${id}`),
  getByMovie: (movieId: number): Promise<AxiosResponse<Rating[]>> =>
    axiosInstance.get('/ratings', { params: { movieId } }),
  create: (data: Partial<Rating>): Promise<AxiosResponse<Rating>> =>
    axiosInstance.post('/ratings', data),
  update: (id: number, data: Partial<Rating>): Promise<AxiosResponse<Rating>> =>
    axiosInstance.patch(`/ratings/${id}`, data),
  delete: (id: number): Promise<AxiosResponse<void>> =>
    axiosInstance.delete(`/ratings/${id}`),
};

// Banner type
export interface Banner {
  id: number;
  type: 'movie' | 'event';
  title?: string;
  image?: string;
  link?: string;
  movieId?: number;
  order: number;
  status: 'active' | 'inactive';
  createdAt: string;
}

// Banners API
export const bannersApi = {
  getAll: (): Promise<AxiosResponse<Banner[]>> =>
    axiosInstance.get('/banners'),
  getActive: (): Promise<AxiosResponse<Banner[]>> =>
    axiosInstance.get('/banners', { params: { status: 'active', _sort: 'order', _order: 'asc' } }),
  getById: (id: number): Promise<AxiosResponse<Banner>> =>
    axiosInstance.get(`/banners/${id}`),
  create: (data: Omit<Banner, 'id' | 'createdAt'>): Promise<AxiosResponse<Banner>> =>
    axiosInstance.post('/banners', {
      ...data,
      createdAt: new Date().toISOString(),
    }),
  update: (id: number, data: Partial<Banner>): Promise<AxiosResponse<Banner>> =>
    axiosInstance.patch(`/banners/${id}`, data),
  delete: (id: number): Promise<AxiosResponse<void>> =>
    axiosInstance.delete(`/banners/${id}`),
  updateOrder: (id: number, order: number): Promise<AxiosResponse<Banner>> =>
    axiosInstance.patch(`/banners/${id}`, { order }),
};

// Backward compatibility aliases
export const cinemasApi = theatersApi;

export default {
  genres: genresApi,
  movies: moviesApi,
  theaters: theatersApi,
  cinemas: cinemasApi, // Backward compatibility
  screens: screensApi,
  ticketPrices: ticketPricesApi,
  showtimes: showtimesApi,
  bookings: bookingsApi,
  seats: seatsApi,
  news: newsApi,
  promotions: promotionsApi,
  festivals: festivalsApi,
  users: usersApi,
  payments: paymentsApi,
  auth: authApi,
  ratings: ratingsApi,
  banners: bannersApi,
};
