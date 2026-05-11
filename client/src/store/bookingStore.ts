import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { STORAGE_KEYS } from '@config';
import type { Showtime, Seat, Movie, Theater } from '../types';

interface Combo {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

interface BookingState {
  // Step 1: Movie selection
  selectedMovie: Movie | null;

  // Step 2: Theater & Showtime selection
  selectedTheater: Theater | null;
  selectedShowtime: Showtime | null;

  // Step 3: Seat selection
  selectedSeats: Seat[];
  seatsTotal: number;

  // Step 4: Combo selection (optional)
  selectedCombos: Combo[];
  combosTotal: number;

  // Total price
  totalPrice: number;

  // Booking timer (10 minutes to complete)
  bookingStartTime: number | null;
  bookingExpiry: number | null;

  // Actions - Step 1: Movie
  setMovie: (movie: Movie) => void;

  // Actions - Step 2: Theater & Showtime
  setTheater: (theater: Theater) => void;
  setShowtime: (showtime: Showtime) => void;

  // Actions - Step 3: Seats
  addSeat: (seat: Seat) => void;
  removeSeat: (seatId: string) => void;
  toggleSeat: (seat: Seat) => void;
  clearSeats: () => void;
  isSeatSelected: (seatId: string) => boolean;

  // Actions - Step 4: Combos
  addCombo: (combo: Omit<Combo, 'quantity'>) => void;
  removeCombo: (comboId: number) => void;
  updateComboQuantity: (comboId: number, quantity: number) => void;
  clearCombos: () => void;

  // Calculations
  calculateSeatsTotal: () => number;
  calculateCombosTotal: () => number;
  calculateTotalPrice: () => number;

  // Booking timer
  startBookingTimer: () => void;
  isBookingExpired: () => boolean;
  getRemainingTime: () => number;

  // Clear all booking data
  clearBooking: () => void;

  // Validation
  isReadyForPayment: () => boolean;

  // Get booking data for payment
  getBookingData: () => {
    showtime: Showtime | null;
    seats: Seat[];
    movie: Movie | null;
    theater: Theater | null;
    totalPrice: number;
  };
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      // Initial state
      selectedMovie: null,
      selectedTheater: null,
      selectedShowtime: null,
      selectedSeats: [],
      seatsTotal: 0,
      selectedCombos: [],
      combosTotal: 0,
      totalPrice: 0,
      bookingStartTime: null,
      bookingExpiry: null,

      // Movie actions
      setMovie: (movie) => set({ selectedMovie: movie }),

      // Theater & Showtime actions
      setTheater: (theater) => set({ selectedTheater: theater }),

      setShowtime: (showtime) => {
        set({
          selectedShowtime: showtime,
          // Clear seats when changing showtime
          selectedSeats: [],
          seatsTotal: 0,
        });
        // Start timer when showtime is selected
        get().startBookingTimer();
      },

      // Seat actions
      addSeat: (seat) => {
        const { selectedSeats } = get();
        if (!selectedSeats.find(s => s.id === seat.id)) {
          const newSeats = [...selectedSeats, seat];
          const total = get().calculateSeatsTotal();
          set({
            selectedSeats: newSeats,
            seatsTotal: total,
            totalPrice: get().calculateTotalPrice()
          });
        }
      },

      removeSeat: (seatId) => {
        const newSeats = get().selectedSeats.filter(s => s.id !== seatId);
        set({
          selectedSeats: newSeats,
          seatsTotal: get().calculateSeatsTotal(),
          totalPrice: get().calculateTotalPrice()
        });
      },

      toggleSeat: (seat) => {
        const exists = get().selectedSeats.find(s => s.id === seat.id);
        if (exists) {
          get().removeSeat(seat.id);
        } else {
          get().addSeat(seat);
        }
      },

      clearSeats: () => set({
        selectedSeats: [],
        seatsTotal: 0,
        totalPrice: get().calculateTotalPrice()
      }),

      isSeatSelected: (seatId) => {
        return !!get().selectedSeats.find(s => s.id === seatId);
      },

      // Combo actions
      addCombo: (combo) => {
        const { selectedCombos } = get();
        const existing = selectedCombos.find(c => c.id === combo.id);

        if (existing) {
          // Increase quantity
          get().updateComboQuantity(combo.id, existing.quantity + 1);
        } else {
          // Add new combo
          const newCombos = [...selectedCombos, { ...combo, quantity: 1 }];
          set({
            selectedCombos: newCombos,
            combosTotal: get().calculateCombosTotal(),
            totalPrice: get().calculateTotalPrice()
          });
        }
      },

      removeCombo: (comboId) => {
        const newCombos = get().selectedCombos.filter(c => c.id !== comboId);
        set({
          selectedCombos: newCombos,
          combosTotal: get().calculateCombosTotal(),
          totalPrice: get().calculateTotalPrice()
        });
      },

      updateComboQuantity: (comboId, quantity) => {
        if (quantity <= 0) {
          get().removeCombo(comboId);
          return;
        }

        const newCombos = get().selectedCombos.map(c =>
          c.id === comboId ? { ...c, quantity } : c
        );
        set({
          selectedCombos: newCombos,
          combosTotal: get().calculateCombosTotal(),
          totalPrice: get().calculateTotalPrice()
        });
      },

      clearCombos: () => set({
        selectedCombos: [],
        combosTotal: 0,
        totalPrice: get().calculateTotalPrice()
      }),

      // Calculations
      calculateSeatsTotal: () => {
        return get().selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
      },

      calculateCombosTotal: () => {
        return get().selectedCombos.reduce(
          (sum, combo) => sum + (combo.price * combo.quantity),
          0
        );
      },

      calculateTotalPrice: () => {
        return get().calculateSeatsTotal() + get().calculateCombosTotal();
      },

      // Booking timer (10 minutes)
      startBookingTimer: () => {
        const now = Date.now();
        const expiry = now + (10 * 60 * 1000); // 10 minutes
        set({
          bookingStartTime: now,
          bookingExpiry: expiry
        });
      },

      isBookingExpired: () => {
        const { bookingExpiry } = get();
        if (!bookingExpiry) return false;
        return Date.now() > bookingExpiry;
      },

      getRemainingTime: () => {
        const { bookingExpiry } = get();
        if (!bookingExpiry) return 0;
        const remaining = bookingExpiry - Date.now();
        return remaining > 0 ? remaining : 0;
      },

      // Clear all booking data
      clearBooking: () => set({
        selectedMovie: null,
        selectedTheater: null,
        selectedShowtime: null,
        selectedSeats: [],
        seatsTotal: 0,
        selectedCombos: [],
        combosTotal: 0,
        totalPrice: 0,
        bookingStartTime: null,
        bookingExpiry: null,
      }),

      // Validation
      isReadyForPayment: () => {
        const { selectedShowtime, selectedSeats, bookingExpiry } = get();

        // Must have showtime
        if (!selectedShowtime) return false;

        // Must have at least one seat
        if (selectedSeats.length === 0) return false;

        // Booking must not be expired
        if (bookingExpiry && Date.now() > bookingExpiry) return false;

        return true;
      },

      // Get booking data
      getBookingData: () => {
        const state = get();
        return {
          showtime: state.selectedShowtime,
          seats: state.selectedSeats,
          movie: state.selectedMovie,
          theater: state.selectedTheater,
          totalPrice: state.totalPrice,
        };
      },
    }),
    {
      name: STORAGE_KEYS.BOOKING_DRAFT,
      partialize: (state) => ({
        selectedMovie: state.selectedMovie,
        selectedTheater: state.selectedTheater,
        selectedShowtime: state.selectedShowtime,
        selectedSeats: state.selectedSeats,
        selectedCombos: state.selectedCombos,
        bookingStartTime: state.bookingStartTime,
        bookingExpiry: state.bookingExpiry,
      }),
    }
  )
);
