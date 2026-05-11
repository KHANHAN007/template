/**
 * Services Router
 * Centralized exports for all API services
 */

export { default as axiosInstance } from '@services/axios';
export {
    moviesApi,
    cinemasApi,
    theatersApi,
    screensApi,
    showtimesApi,
    bookingsApi,
    seatsApi,
    usersApi,
    authApi,
    newsApi,
    promotionsApi,
    festivalsApi,
    paymentsApi,
    ratingsApi,
    bannersApi,
    type Banner,
} from '@services/api';

export type { Movie } from '@/types';