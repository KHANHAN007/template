import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { STORAGE_KEYS } from '@config';

interface FavoritesState {
    favoriteMovieIds: number[];
    addFavorite: (movieId: number) => void;
    removeFavorite: (movieId: number) => void;
    toggleFavorite: (movieId: number) => void;
    isFavorite: (movieId: number) => boolean;
    clearFavorites: () => void;
}

export const useFavoritesStore = create<FavoritesState>()(
    persist(
        (set, get) => ({
            favoriteMovieIds: [],

            addFavorite: (movieId: number) => {
                const favorites = get().favoriteMovieIds;
                if (!favorites.includes(movieId)) {
                    set({ favoriteMovieIds: [...favorites, movieId] });
                }
            },

            removeFavorite: (movieId: number) => {
                set({
                    favoriteMovieIds: get().favoriteMovieIds.filter(id => id !== movieId),
                });
            },

            toggleFavorite: (movieId: number) => {
                if (get().isFavorite(movieId)) {
                    get().removeFavorite(movieId);
                } else {
                    get().addFavorite(movieId);
                }
            },

            isFavorite: (movieId: number) => {
                return get().favoriteMovieIds.includes(movieId);
            },

            clearFavorites: () => set({ favoriteMovieIds: [] }),
        }),
        {
            name: STORAGE_KEYS.FAVORITES,
        }
    )
);
