export interface Genre {
    id: number;
    name: string;
    slug: string;
    description: string;
}

export interface Movie {
    id: number;
    title: string;
    englishTitle: string;
    description: string;
    director: string;
    cast: string[];
    genreIds: number[];
    duration: number;
    releaseDate: string;
    rating: string;
    language: string;
    poster: string;
    banner: string;
    trailer: string;
    status: 'now-showing' | 'coming-soon' | 'special-screening';
    views: number;
    createdAt: string;
    updatedAt: string;
}

export interface Theater {
    id: number;
    name: string;
    address: string;
    city: string;
    phone: string;
    facilities: string[];
    coordinates: {
        lat: number;
        lng: number;
    };
    status: 'active' | 'inactive';
    createdAt: string;
}

export interface Screen {
    id: number;
    theaterId: number;
    name: string;
    type: 'IMAX' | '4DX' | '2D' | '3D';
    rows: number;
    seatsPerRow: number;
    totalSeats: number;
    status: 'active' | 'inactive';
}

export interface TicketPrice {
    id: number;
    seatType: 'standard' | 'vip' | 'couple';
    dayType: 'weekday' | 'weekend' | 'holiday';
    screenType: 'IMAX' | '4DX' | '2D' | '3D';
    price: number;
}

export interface Showtime {
    id: number;
    movieId: number;
    theaterId: number;
    screenId: number;
    date: string;
    time: string;
    format: string;
    language: string;
    availableSeats: number;
    totalSeats: number;
    status: 'active' | 'inactive' | 'sold-out';
    createdAt: string;
}

export interface Seat {
    id: string;
    row: string;
    number: number;
    type: 'standard' | 'vip' | 'couple';
    price: number;
    status: 'available' | 'selected' | 'booked' | 'reserved';
}

export interface SeatsResponse {
    showtimeId: number;
    screenId: number;
    screenName: string;
    totalSeats: number;
    availableSeats: number;
    seats: Seat[];
}

export interface Booking {
    id: number;
    userId?: number;
    showtimeId: number;
    seatIds: string[];
    totalPrice: number;
    paymentMethod: string;
    bookingStatus: 'pending' | 'confirmed' | 'cancelled' | 'expired';
    paymentStatus: 'pending' | 'completed' | 'failed' | 'refunded';
    bookingDate: string;
    bookingCode: string;
    expiryTime: string;
    isUsed: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Payment {
    id: number;
    bookingId: number;
    userId: number;
    method: string;
    amount: number;
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    transactionId: string;
    paymentDate: string;
    createdAt: string;
}

export interface News {
    id: number;
    title: string;
    slug: string;
    summary: string;
    content: string;
    image: string;
    category: string;
    publishDate: string;
    author: string;
    views: number;
}

export interface Rating {
    id: number;
    movieId: number;
    userId?: number;
    userName: string;
    rating: number;
    comment: string;
    createdAt: string;
}

export interface Promotion {
    id: number;
    title: string;
    description: string;
    discount: number;
    discountType: 'percentage' | 'fixed';
    validFrom: string;
    validTo: string;
    image: string;
    terms: string;
    status: 'active' | 'inactive' | 'expired';
}

export interface Festival {
    id: number;
    title: string;
    slug: string;
    description: string;
    startDate: string;
    endDate: string;
    venue: string;
    image: string;
    banner: string;
    movies: {
        title: string;
        country: string;
        duration: number;
        date: string;
    }[];
    status: 'upcoming' | 'ongoing' | 'ended';
}

export interface User {
    id: number;
    email: string;
    password?: string;
    fullName: string;
    phone: string;
    dateOfBirth: string;
    gender: 'male' | 'female' | 'other';
    role: 'admin' | 'user' | 'staff';
    membershipLevel: 'bronze' | 'silver' | 'gold' | 'platinum';
    points: number;
    avatar?: string;
    status: 'active' | 'inactive' | 'blocked';
    createdAt: string;
    updatedAt: string;
}

export interface BookingData {
    showtime: Showtime | null;
    movie: Movie | null;
    theater: Theater | null;
    screen: Screen | null;
    seats: Seat[];
    totalPrice: number;
}

// Backward compatibility
export interface Cinema extends Theater { }

export interface ApiResponse<T> {
    data: T;
    message?: string;
    error?: string;
}

export interface PaginationParams {
    page?: number;
    limit?: number;
    sort?: string;
    order?: 'asc' | 'desc';
}

export interface FilterParams {
    search?: string;
    status?: string;
    category?: string;
    city?: string;
    date?: string;
    [key: string]: any;
}
