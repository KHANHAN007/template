import axiosInstance from '../axios';
import type { AxiosResponse } from 'axios';
import type { Genre, TicketPrice, Rating, News, Promotion, Festival, Payment, FilterParams } from '../../types';

/**
 * Genres API
 */
export const genresApi = {
    getAll: (): Promise<AxiosResponse<Genre[]>> =>
        axiosInstance.get('/genres'),
    getById: (id: number): Promise<AxiosResponse<Genre>> =>
        axiosInstance.get(`/genres/${id}`),
};

/**
 * Ticket Prices API
 */
export const ticketPricesApi = {
    getAll: (): Promise<AxiosResponse<TicketPrice[]>> =>
        axiosInstance.get('/ticket_prices'),
    getPrice: (params: { seatType: string; dayType: string; screenType: string }): Promise<AxiosResponse<TicketPrice[]>> =>
        axiosInstance.get('/ticket_prices', { params }),
};

/**
 * Ratings API
 */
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

/**
 * News API
 */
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

/**
 * Promotions API
 */
export const promotionsApi = {
    getAll: (params?: FilterParams): Promise<AxiosResponse<Promotion[]>> =>
        axiosInstance.get('/promotions', { params }),
    getById: (id: number): Promise<AxiosResponse<Promotion>> =>
        axiosInstance.get(`/promotions/${id}`),
    getActive: (): Promise<AxiosResponse<Promotion[]>> =>
        axiosInstance.get('/promotions', { params: { status: 'active' } }),
};

/**
 * Festivals API
 */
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

/**
 * Payments API
 */
export const paymentsApi = {
    create: (data: Partial<Payment>): Promise<AxiosResponse<Payment>> =>
        axiosInstance.post('/payments', data),
    getById: (id: number): Promise<AxiosResponse<Payment>> =>
        axiosInstance.get(`/payments/${id}`),
    getByBooking: (bookingId: number): Promise<AxiosResponse<Payment[]>> =>
        axiosInstance.get('/payments', { params: { bookingId } }),
};
