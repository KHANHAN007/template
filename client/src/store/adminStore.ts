import { create } from 'zustand';
import type { Movie, Theater, Showtime, Booking } from '../types';

interface AdminStats {
    totalRevenue: number;
    totalBookings: number;
    totalMovies: number;
    totalTheaters: number;
    todayRevenue: number;
    todayBookings: number;
    monthRevenue: number;
    monthBookings: number;
    growthRate: number;
}

interface AdminState {
    // Statistics
    stats: AdminStats | null;
    statsLoading: boolean;

    // Movies management
    movies: Movie[];
    moviesLoading: boolean;
    selectedMovie: Movie | null;

    // Theaters management
    theaters: Theater[];
    theatersLoading: boolean;
    selectedTheater: Theater | null;

    // Showtimes management
    showtimes: Showtime[];
    showtimesLoading: boolean;
    selectedShowtime: Showtime | null;

    // Bookings
    bookings: Booking[];
    bookingsLoading: boolean;

    // Actions for stats
    setStats: (stats: AdminStats) => void;
    setStatsLoading: (loading: boolean) => void;

    // Actions for movies
    setMovies: (movies: Movie[]) => void;
    setMoviesLoading: (loading: boolean) => void;
    setSelectedMovie: (movie: Movie | null) => void;
    addMovie: (movie: Movie) => void;
    updateMovie: (id: number, movie: Partial<Movie>) => void;
    removeMovie: (id: number) => void;

    // Actions for theaters
    setTheaters: (theaters: Theater[]) => void;
    setTheatersLoading: (loading: boolean) => void;
    setSelectedTheater: (theater: Theater | null) => void;
    addTheater: (theater: Theater) => void;
    updateTheater: (id: number, theater: Partial<Theater>) => void;
    removeTheater: (id: number) => void;

    // Actions for showtimes
    setShowtimes: (showtimes: Showtime[]) => void;
    setShowtimesLoading: (loading: boolean) => void;
    setSelectedShowtime: (showtime: Showtime | null) => void;
    addShowtime: (showtime: Showtime) => void;
    updateShowtime: (id: number, showtime: Partial<Showtime>) => void;
    removeShowtime: (id: number) => void;

    // Actions for bookings
    setBookings: (bookings: Booking[]) => void;
    setBookingsLoading: (loading: boolean) => void;

    // Clear all admin data
    clearAdminData: () => void;
}

export const useAdminStore = create<AdminState>((set) => ({
    // Initial state
    stats: null,
    statsLoading: false,
    movies: [],
    moviesLoading: false,
    selectedMovie: null,
    theaters: [],
    theatersLoading: false,
    selectedTheater: null,
    showtimes: [],
    showtimesLoading: false,
    selectedShowtime: null,
    bookings: [],
    bookingsLoading: false,

    // Stats actions
    setStats: (stats) => set({ stats }),
    setStatsLoading: (loading) => set({ statsLoading: loading }),

    // Movies actions
    setMovies: (movies) => set({ movies }),
    setMoviesLoading: (loading) => set({ moviesLoading: loading }),
    setSelectedMovie: (movie) => set({ selectedMovie: movie }),
    addMovie: (movie) => set((state) => ({ movies: [...state.movies, movie] })),
    updateMovie: (id, movieData) => set((state) => ({
        movies: state.movies.map((m) => m.id === id ? { ...m, ...movieData } : m)
    })),
    removeMovie: (id) => set((state) => ({
        movies: state.movies.filter((m) => m.id !== id)
    })),

    // Theaters actions
    setTheaters: (theaters) => set({ theaters }),
    setTheatersLoading: (loading) => set({ theatersLoading: loading }),
    setSelectedTheater: (theater) => set({ selectedTheater: theater }),
    addTheater: (theater) => set((state) => ({ theaters: [...state.theaters, theater] })),
    updateTheater: (id, theaterData) => set((state) => ({
        theaters: state.theaters.map((t) => t.id === id ? { ...t, ...theaterData } : t)
    })),
    removeTheater: (id) => set((state) => ({
        theaters: state.theaters.filter((t) => t.id !== id)
    })),

    // Showtimes actions
    setShowtimes: (showtimes) => set({ showtimes }),
    setShowtimesLoading: (loading) => set({ showtimesLoading: loading }),
    setSelectedShowtime: (showtime) => set({ selectedShowtime: showtime }),
    addShowtime: (showtime) => set((state) => ({ showtimes: [...state.showtimes, showtime] })),
    updateShowtime: (id, showtimeData) => set((state) => ({
        showtimes: state.showtimes.map((s) => s.id === id ? { ...s, ...showtimeData } : s)
    })),
    removeShowtime: (id) => set((state) => ({
        showtimes: state.showtimes.filter((s) => s.id !== id)
    })),

    // Bookings actions
    setBookings: (bookings) => set({ bookings }),
    setBookingsLoading: (loading) => set({ bookingsLoading: loading }),

    // Clear all data
    clearAdminData: () => set({
        stats: null,
        movies: [],
        selectedMovie: null,
        theaters: [],
        selectedTheater: null,
        showtimes: [],
        selectedShowtime: null,
        bookings: [],
    }),
}));
