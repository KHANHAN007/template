// LEGACY REACT COMPONENT
// Convert this to Thymeleaf template
// DO NOT use React in final system

import { useEffect, useState } from 'react';
import { Row, Col, Typography, Select, DatePicker, Spin, Empty, Input, Tabs } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { moviesApi } from '@services/api/movies.api';
import { MovieCard } from '@routes/components';
import { useGenres } from '@/hooks/useGenres';
import type { Movie } from '@/types';
import dayjs, { Dayjs } from 'dayjs';
import '../styles/MoviesPage.css';

const { Title } = Typography;
const { Option } = Select;

const MoviesPage = () => {
    const [movies, setMovies] = useState<Movie[]>([]);
    const [filteredMovies, setFilteredMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
    const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('now-showing');
    const { genres } = useGenres();

    useEffect(() => {
        fetchMovies();
    }, [activeTab]);

    useEffect(() => {
        filterMovies();
    }, [movies, selectedGenre, searchQuery]);

    const fetchMovies = async () => {
        try {
            setLoading(true);
            const params: any = { status: activeTab };
            const response = await moviesApi.getAll(params);
            setMovies(response.data || []);
        } catch (error) {
            console.error('Error fetching movies:', error);
        } finally {
            setLoading(false);
        }
    };

    const filterMovies = () => {
        let filtered = [...movies];

        if (selectedGenre) {
            filtered = filtered.filter(movie => movie.genreIds.includes(selectedGenre));
        }

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(movie =>
                movie.title.toLowerCase().includes(query) ||
                movie.englishTitle.toLowerCase().includes(query)
            );
        }

        setFilteredMovies(filtered);
    };

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(e.target.value);
    };

    const tabItems = [
        {
            key: 'now-showing',
            label: 'Phim đang chiếu',
            children: null,
        },
        {
            key: 'coming-soon',
            label: 'Phim sắp chiếu',
            children: null,
        },
    ];

    return (
        <div className="movies-page">
            <div className="movies-header">
                <Title level={2}>Lịch Chiếu Phim</Title>

                <div className="movies-filters">
                    <Input
                        placeholder="Tìm kiếm phim..."
                        prefix={<SearchOutlined />}
                        allowClear
                        value={searchQuery}
                        onChange={handleSearch}
                        style={{ width: 300 }}
                    />

                    <Select
                        placeholder="Thể loại"
                        allowClear
                        value={selectedGenre}
                        onChange={setSelectedGenre}
                        style={{ width: 200 }}
                    >
                        {genres.map(genre => (
                            <Option key={genre.id} value={genre.id}>
                                {genre.name}
                            </Option>
                        ))}
                    </Select>

                    <DatePicker
                        value={selectedDate}
                        onChange={(date) => setSelectedDate(date || dayjs())}
                        format="DD/MM/YYYY"
                        style={{ width: 200 }}
                    />
                </div>
            </div>

            <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                items={tabItems}
                className="movies-tabs"
            />

            {loading ? (
                <div className="loading-container">
                    <Spin size="large" />
                </div>
            ) : filteredMovies.length === 0 ? (
                <Empty description="Không tìm thấy phim" />
            ) : (
                <Row gutter={[24, 24]} className="movies-grid">
                    {filteredMovies.map(movie => (
                        <Col xs={24} sm={12} md={8} lg={6} key={movie.id}>
                            <MovieCard movie={movie} />
                        </Col>
                    ))}
                </Row>
            )}
        </div>
    );
};

export default MoviesPage;
