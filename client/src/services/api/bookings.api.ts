import axiosInstance from '../axios';
import type { AxiosResponse } from 'axios';
import type { Booking, FilterParams } from '../../types';

/**
 * Bookings API
 * Handle ticket bookings and cancellations
 */
export const bookingsApi = {
    /**
     * Get all bookings (Admin) or user's bookings
     * @param params - filter parameters (userId, status, date, etc.)
     */
    getAll: (params?: FilterParams): Promise<AxiosResponse<Booking[]>> =>
        axiosInstance.get('/bookings', { params }),

    /**
     * Get booking by ID
     * @param id - booking ID
     */
    getById: (id: number): Promise<AxiosResponse<Booking>> =>
        axiosInstance.get(`/bookings/${id}`),

    /**
     * Get bookings for a specific user
     * @param userId - user ID
     */
    getByUser: (userId: number): Promise<AxiosResponse<Booking[]>> =>
        axiosInstance.get('/bookings', { params: { userId } }),

    /**
     * Validate seat availability before booking
     * Checks if selected seats are still available
     * @param data - showtime ID and seat IDs to validate
     */
    validate: (data: {
        showtimeId: number;
        seatIds: string[]
    }): Promise<AxiosResponse<{
        valid: boolean;
        message: string;
        availableSeats?: number;
        unavailableSeats?: string[]
    }>> =>
        axiosInstance.post('/bookings/validate', data),

    /**
     * Create new booking
     * @param data - booking data including userId, showtimeId, seatIds, totalPrice
     */
    create: (data: Partial<Booking>): Promise<AxiosResponse<Booking>> =>
        axiosInstance.post('/bookings', data),

    /**
     * Update booking
     * @param id - booking ID
     * @param data - updated booking data
     */
    update: (id: number, data: Partial<Booking>): Promise<AxiosResponse<Booking>> =>
        axiosInstance.patch(`/bookings/${id}`, data),

    /**
     * Cancel booking
     * Sets booking status to 'cancelled'
     * Must be before 2 hours of showtime
     * @param id - booking ID
     */
    cancel: (id: number): Promise<AxiosResponse<Booking>> =>
        axiosInstance.patch(`/bookings/${id}`, { bookingStatus: 'cancelled' }),

    /**
     * Mark booking as used (scanned at theater)
     * @param id - booking ID
     */
    markAsUsed: (id: number): Promise<AxiosResponse<Booking>> =>
        axiosInstance.patch(`/bookings/${id}`, { isUsed: true }),
};
