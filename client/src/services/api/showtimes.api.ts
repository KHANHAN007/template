import axiosInstance from '../axios';
import type { AxiosResponse } from 'axios';
import type { Showtime, FilterParams } from '../../types';

/**
 * Showtimes API
 * Manage movie showtimes
 */
export const showtimesApi = {
    /**
     * Get all showtimes with optional filters
     * @param params - filter parameters (movieId, theaterId, date, etc.)
     */
    getAll: (params?: FilterParams): Promise<AxiosResponse<Showtime[]>> =>
        axiosInstance.get('/showtimes', { params }),

    /**
     * Get showtime by ID
     * @param id - showtime ID
     */
    getById: (id: number): Promise<AxiosResponse<Showtime>> =>
        axiosInstance.get(`/showtimes/${id}`),

    /**
     * Get showtimes for a specific movie
     * @param movieId - movie ID
     * @param params - additional filters (date, theaterId, etc.)
     */
    getByMovie: (movieId: number, params?: FilterParams): Promise<AxiosResponse<Showtime[]>> =>
        axiosInstance.get(`/showtimes/movie/${movieId}`, { params }),

    /**
     * Get showtimes in a specific theater
     * @param theaterId - theater ID
     * @param params - additional filters (date, movieId, etc.)
     */
    getByTheater: (theaterId: number, params?: FilterParams): Promise<AxiosResponse<Showtime[]>> =>
        axiosInstance.get('/showtimes', { params: { theaterId, ...params } }),

    /**
     * Get showtimes for a specific movie in a specific theater
     * @param movieId - movie ID
     * @param theaterId - theater ID
     * @param params - additional filters (date, etc.)
     */
    getByMovieAndTheater: (movieId: number, theaterId: number, params?: FilterParams): Promise<AxiosResponse<Showtime[]>> =>
        axiosInstance.get('/showtimes', { params: { movieId, theaterId, ...params } }),

    /**
     * Create new showtime (Admin only)
     * @param data - showtime data
     */
    create: (data: Partial<Showtime>): Promise<AxiosResponse<Showtime>> =>
        axiosInstance.post('/showtimes', data),

    /**
     * Update showtime (Admin only)
     * @param id - showtime ID
     * @param data - updated showtime data
     */
    update: (id: number, data: Partial<Showtime>): Promise<AxiosResponse<Showtime>> =>
        axiosInstance.patch(`/showtimes/${id}`, data),

    /**
     * Delete showtime (Admin only)
     * @param id - showtime ID
     */
    delete: (id: number): Promise<AxiosResponse<void>> =>
        axiosInstance.delete(`/showtimes/${id}`),
};
