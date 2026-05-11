import { useState, useEffect } from 'react';
import { genresApi } from '@/services/api';
import type { Genre } from '@/types';

export const useGenres = () => {
    const [genres, setGenres] = useState<Genre[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        fetchGenres();
    }, []);

    const fetchGenres = async () => {
        try {
            setLoading(true);
            const response = await genresApi.getAll();
            setGenres(response.data);
        } catch (err) {
            setError(err as Error);
            console.error('Error fetching genres:', err);
        } finally {
            setLoading(false);
        }
    };

    const getGenreById = (id: number): Genre | undefined => {
        return genres.find((genre) => genre.id === id);
    };

    const getGenresByIds = (ids: number[]): Genre[] => {
        return genres.filter((genre) => ids.includes(genre.id));
    };

    const getGenreNames = (ids: number[]): string => {
        const genreList = getGenresByIds(ids);
        return genreList.map((g) => g.name).join(', ');
    };

    return {
        genres,
        loading,
        error,
        getGenreById,
        getGenresByIds,
        getGenreNames,
    };
};
