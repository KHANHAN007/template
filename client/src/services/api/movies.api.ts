import axiosInstance from '../axios';
import type { AxiosResponse } from 'axios';
import type { Movie, FilterParams } from '../../types';

/**
 * Movies API
 * Public APIs for browsing movies
 */
export const moviesApi = {
    /**
     * Get all movies with optional filters
     * @param params - filter parameters (status, genre, etc.)
     */
    getAll: (params?: FilterParams): Promise<AxiosResponse<Movie[]>> =>
        axiosInstance.get('/movies', { params }),

    /**
     * Get movie by ID
     * @param id - movie ID
     */
    getById: (id: number): Promise<AxiosResponse<Movie>> =>
        axiosInstance.get(`/movies/${id}`),

    /**
     * Search movies by keyword
     * @param query - search query
     */
    search: (query: string): Promise<AxiosResponse<Movie[]>> =>
        axiosInstance.get('/movies/search', { params: { q: query } }),

    /**
     * Get movies showing in a specific theater
     * @param theaterId - theater ID
     */
    getByTheater: (theaterId: number): Promise<AxiosResponse<Movie[]>> =>
        axiosInstance.get(`/movies/theater/${theaterId}`),

    /**
     * Get now-showing movies
     */
    getNowShowing: (): Promise<AxiosResponse<Movie[]>> =>
        axiosInstance.get('/movies', { params: { status: 'now-showing' } }),

    /**
     * Get coming-soon movies
     */
    getComingSoon: (): Promise<AxiosResponse<Movie[]>> =>
        axiosInstance.get('/movies', { params: { status: 'coming-soon' } }),

    /**
     * Create new movie (Admin only)
     * @param data - movie data
     */
    create: (data: Partial<Movie>): Promise<AxiosResponse<Movie>> =>
        axiosInstance.post('/movies', data),

    /**
     * Update movie (Admin only)
     * @param id - movie ID
     * @param data - updated movie data
     */
    update: (id: number, data: Partial<Movie>): Promise<AxiosResponse<Movie>> =>
        axiosInstance.patch(`/movies/${id}`, data),

    /**
     * Delete movie (Admin only)
     * @param id - movie ID
     */
    delete: (id: number): Promise<AxiosResponse<void>> =>
        axiosInstance.delete(`/movies/${id}`),
};
