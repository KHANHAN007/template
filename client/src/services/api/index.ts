/**
 * API Services - Modular Organization
 * Export all API modules from a single entry point
 */

// Core APIs
export * from './auth.api';
export * from './movies.api';
export * from './theaters.api';
export * from './showtimes.api';
export * from './seats.api';
export * from './bookings.api';
export * from './users.api';

// Common/Utility APIs
export * from './common.api';

// Admin APIs
export * from './admin.api';

// Default export for backward compatibility
import { authApi } from './auth.api';
import { moviesApi } from './movies.api';
import { theatersApi, screensApi, cinemasApi } from './theaters.api';
import { showtimesApi } from './showtimes.api';
import { seatsApi } from './seats.api';
import { bookingsApi } from './bookings.api';
import { usersApi } from './users.api';
import { genresApi, ticketPricesApi, ratingsApi, newsApi, promotionsApi, festivalsApi, paymentsApi } from './common.api';
import { adminApi } from './admin.api';

export default {
    // Authentication
    auth: authApi,

    // Core entities
    movies: moviesApi,
    theaters: theatersApi,
    screens: screensApi,
    showtimes: showtimesApi,
    seats: seatsApi,
    bookings: bookingsApi,
    users: usersApi,

    // Common/Utility
    genres: genresApi,
    ticketPrices: ticketPricesApi,
    ratings: ratingsApi,
    news: newsApi,
    promotions: promotionsApi,
    festivals: festivalsApi,
    payments: paymentsApi,

    // Admin
    admin: adminApi,

    // Backward compatibility
    cinemas: cinemasApi,
};
