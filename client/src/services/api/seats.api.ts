import axiosInstance from '../axios';
import type { AxiosResponse } from 'axios';
import type { Seat, SeatsResponse } from '../../types';

/**
 * Seats API
 * Manage seats and seat availability
 */
export const seatsApi = {
    /**
     * Get seat map for a specific showtime
     * Returns full seat layout with availability status
     * @param showtimeId - showtime ID
     */
    getByShowtime: (showtimeId: number): Promise<AxiosResponse<SeatsResponse>> =>
        axiosInstance.get(`/seats/showtime/${showtimeId}`),

    /**
     * Get available seats for a showtime
     * @param showtimeId - showtime ID
     */
    getAvailable: (showtimeId: number): Promise<AxiosResponse<Seat[]>> =>
        axiosInstance.get('/seats', { params: { showtimeId, status: 'available' } }),

    /**
     * Update seat status (usually called after booking)
     * @param seatId - seat ID
     * @param status - new status ('available', 'booked', 'selected')
     */
    updateStatus: (seatId: string, status: 'available' | 'booked' | 'selected'): Promise<AxiosResponse<Seat>> =>
        axiosInstance.patch(`/seats/${seatId}`, { status }),
};
