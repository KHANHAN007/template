import { lazy } from 'react';

// Lazy load pages for better performance
export const HomePage = lazy(() => import('@pages/HomePage/HomePage'));
export const MoviesPage = lazy(() => import('@pages/MoviesPage/MoviesPage'));
export const CinemasPage = lazy(() => import('@pages/CinemasPage/CinemasPage'));
export const NewsPage = lazy(() => import('@pages/NewsPage/NewsPage'));
export const MovieDetailPage = lazy(() => import('@pages/MovieDetailPage/MovieDetailPage'));
export const BookingPage = lazy(() => import('@pages/BookingPage/BookingPage'));
export const PaymentPage = lazy(() => import('@pages/PaymentPage/PaymentPage'));
export const PaymentSuccessPage = lazy(() => import('@pages/PaymentSuccessPage/PaymentSuccessPage'));
export const LoginPage = lazy(() => import('@pages/LoginPage/LoginPage'));
export const RegisterPage = lazy(() => import('@pages/RegisterPage/RegisterPage'));
export const ProfilePage = lazy(() => import('@pages/ProfilePage/ProfilePage'));
export const AdminDashboard = lazy(() => import('@pages/AdminDashboard/AdminDashboard'));
export const AdminBannersPage = lazy(() => import('@pages/AdminBanners/AdminBanners'));
export const AdminMoviesPage = lazy(() => import('@pages/AdminMovies/AdminMoviesPage'));
export const AdminTheatersPage = lazy(() => import('@pages/AdminTheaters/AdminTheatersPage'));
export const AdminShowtimesPage = lazy(() => import('@pages/AdminShowtimes/AdminShowtimesPage'));
export const AdminReportsPage = lazy(() => import('@pages/AdminReports/AdminReportsPage'));

// Route paths
export const ROUTE_PATHS = {
    HOME: '/',
    MOVIES: '/movies',
    CINEMAS: '/cinemas',
    NEWS: '/news',
    MOVIE_DETAIL: '/movie/:id',
    BOOKING: '/booking/:showtimeId',
    PAYMENT: '/payment',
    PAYMENT_SUCCESS: '/payment/success',
    LOGIN: '/login',
    REGISTER: '/register',
    PROFILE: '/profile',
    ADMIN_DASHBOARD: '/admin/dashboard',
    ADMIN_BANNERS: '/admin/banners',
    ADMIN_MOVIES: '/admin/movies',
    ADMIN_THEATERS: '/admin/theaters',
    ADMIN_SHOWTIMES: '/admin/showtimes',
    ADMIN_REPORTS: '/admin/reports',
} as const;

// Route configuration - will be wrapped with JSX in App.tsx
export const routeConfig = [
    {
        path: ROUTE_PATHS.HOME,
        component: HomePage,
        index: true,
    },
    {
        path: ROUTE_PATHS.MOVIES,
        component: MoviesPage,
    },
    {
        path: ROUTE_PATHS.CINEMAS,
        component: CinemasPage,
    },
    {
        path: ROUTE_PATHS.NEWS,
        component: NewsPage,
    },
    {
        path: ROUTE_PATHS.MOVIE_DETAIL,
        component: MovieDetailPage,
    },
    {
        path: ROUTE_PATHS.BOOKING,
        component: BookingPage,
        protected: true,
    },
    {
        path: ROUTE_PATHS.PAYMENT,
        component: PaymentPage,
        protected: true,
    },
    {
        path: ROUTE_PATHS.PAYMENT_SUCCESS,
        component: PaymentSuccessPage,
        protected: true,
    },
    {
        path: ROUTE_PATHS.LOGIN,
        component: LoginPage,
    },
    {
        path: ROUTE_PATHS.REGISTER,
        component: RegisterPage,
    },
    {
        path: ROUTE_PATHS.PROFILE,
        component: ProfilePage,
        protected: true,
    },
    {
        path: ROUTE_PATHS.ADMIN_DASHBOARD,
        component: AdminDashboard,
        admin: true,
    },
    {
        path: ROUTE_PATHS.ADMIN_BANNERS,
        component: AdminBannersPage,
        admin: true,
    },
    {
        path: ROUTE_PATHS.ADMIN_MOVIES,
        component: AdminMoviesPage,
        admin: true,
    },
    {
        path: ROUTE_PATHS.ADMIN_THEATERS,
        component: AdminTheatersPage,
        admin: true,
    },
    {
        path: ROUTE_PATHS.ADMIN_SHOWTIMES,
        component: AdminShowtimesPage,
        admin: true,
    },
    {
        path: ROUTE_PATHS.ADMIN_REPORTS,
        component: AdminReportsPage,
        admin: true,
    },
];

// Helper functions for navigation
export const getMovieDetailPath = (id: number | string): string =>
    ROUTE_PATHS.MOVIE_DETAIL.replace(':id', String(id));

export const getBookingPath = (showtimeId: number | string): string =>
    ROUTE_PATHS.BOOKING.replace(':showtimeId', String(showtimeId));

export const getPaymentPath = (): string => ROUTE_PATHS.PAYMENT;

export const getPaymentSuccessPath = (): string => ROUTE_PATHS.PAYMENT_SUCCESS;
