import axiosInstance from '../axios';
import type { AxiosResponse } from 'axios';

/**
 * Admin-specific APIs
 * Dashboard statistics and reports
 */

interface DashboardStats {
    totalRevenue: number;
    totalBookings: number;
    totalMovies: number;
    totalTheaters: number;
    totalUsers: number;
    todayRevenue: number;
    todayBookings: number;
    monthRevenue: number;
    monthBookings: number;
    growthRate: number;
}

interface RevenueReport {
    date: string;
    revenue: number;
    bookings: number;
}

interface MovieReport {
    movieId: number;
    movieTitle: string;
    revenue: number;
    ticketsSold: number;
    avgPrice: number;
}

interface TheaterReport {
    theaterId: number;
    theaterName: string;
    revenue: number;
    bookings: number;
    occupancyRate: number;
}

/**
 * Admin Dashboard APIs
 */
export const adminApi = {
    /**
     * Get dashboard statistics
     */
    getStats: (): Promise<AxiosResponse<DashboardStats>> =>
        axiosInstance.get('/admin/stats'),

    /**
     * Get revenue report
     * @param params - date range filters
     */
    getRevenueReport: (params?: {
        startDate?: string;
        endDate?: string;
        groupBy?: 'day' | 'week' | 'month'
    }): Promise<AxiosResponse<RevenueReport[]>> =>
        axiosInstance.get('/admin/reports/revenue', { params }),

    /**
     * Get top movies by revenue
     * @param limit - number of movies to return
     */
    getTopMovies: (limit: number = 10): Promise<AxiosResponse<MovieReport[]>> =>
        axiosInstance.get('/admin/reports/movies', { params: { _limit: limit, _sort: 'revenue', _order: 'desc' } }),

    /**
     * Get theater performance report
     */
    getTheaterReports: (params?: {
        startDate?: string;
        endDate?: string
    }): Promise<AxiosResponse<TheaterReport[]>> =>
        axiosInstance.get('/admin/reports/theaters', { params }),

    /**
     * Get booking trends
     */
    getBookingTrends: (params?: {
        period?: 'week' | 'month' | 'year'
    }): Promise<AxiosResponse<{ date: string; count: number }[]>> =>
        axiosInstance.get('/admin/reports/bookings', { params }),

    /**
     * Export report to PDF/Excel
     * @param type - report type
     * @param format - export format
     */
    exportReport: (type: 'revenue' | 'movies' | 'theaters', format: 'pdf' | 'excel'): Promise<AxiosResponse<Blob>> =>
        axiosInstance.get(`/admin/reports/${type}/export`, {
            params: { format },
            responseType: 'blob'
        }),
};
