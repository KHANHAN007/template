import axiosInstance from '../axios';
import type { AxiosResponse } from 'axios';
import type { Theater, Screen, FilterParams } from '../../types';

/**
 * Theaters API
 * Manage theaters and screens
 */
export const theatersApi = {
    /**
     * Get all theaters
     * @param params - filter parameters (city, etc.)
     */
    getAll: (params?: FilterParams): Promise<AxiosResponse<Theater[]>> =>
        axiosInstance.get('/theaters', { params }),

    /**
     * Get theater by ID
     * @param id - theater ID
     */
    getById: (id: number): Promise<AxiosResponse<Theater>> =>
        axiosInstance.get(`/theaters/${id}`),

    /**
     * Get theaters by city
     * @param city - city name
     */
    getByCity: (city: string): Promise<AxiosResponse<Theater[]>> =>
        axiosInstance.get('/theaters', { params: { city } }),

    /**
     * Create new theater (Admin only)
     * @param data - theater data
     */
    create: (data: Partial<Theater>): Promise<AxiosResponse<Theater>> =>
        axiosInstance.post('/theaters', data),

    /**
     * Update theater (Admin only)
     * @param id - theater ID
     * @param data - updated theater data
     */
    update: (id: number, data: Partial<Theater>): Promise<AxiosResponse<Theater>> =>
        axiosInstance.patch(`/theaters/${id}`, data),

    /**
     * Delete theater (Admin only)
     * @param id - theater ID
     */
    delete: (id: number): Promise<AxiosResponse<void>> =>
        axiosInstance.delete(`/theaters/${id}`),
};

/**
 * Screens API
 * Manage screens within theaters
 */
export const screensApi = {
    /**
     * Get all screens
     * @param params - filter parameters (theaterId, type, etc.)
     */
    getAll: (params?: FilterParams): Promise<AxiosResponse<Screen[]>> =>
        axiosInstance.get('/screens', { params }),

    /**
     * Get screen by ID
     * @param id - screen ID
     */
    getById: (id: number): Promise<AxiosResponse<Screen>> =>
        axiosInstance.get(`/screens/${id}`),

    /**
     * Get screens in a specific theater
     * @param theaterId - theater ID
     */
    getByTheater: (theaterId: number): Promise<AxiosResponse<Screen[]>> =>
        axiosInstance.get('/screens', { params: { theaterId } }),

    /**
     * Create new screen (Admin only)
     * @param data - screen data
     */
    create: (data: Partial<Screen>): Promise<AxiosResponse<Screen>> =>
        axiosInstance.post('/screens', data),

    /**
     * Update screen (Admin only)
     * @param id - screen ID
     * @param data - updated screen data
     */
    update: (id: number, data: Partial<Screen>): Promise<AxiosResponse<Screen>> =>
        axiosInstance.patch(`/screens/${id}`, data),

    /**
     * Delete screen (Admin only)
     * @param id - screen ID
     */
    delete: (id: number): Promise<AxiosResponse<void>> =>
        axiosInstance.delete(`/screens/${id}`),
};

// Backward compatibility alias
export const cinemasApi = theatersApi;
