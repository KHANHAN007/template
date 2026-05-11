// LEGACY REACT COMPONENT
// Convert this to Thymeleaf template
// DO NOT use React in final system

import { Card, Tag, Button, message } from 'antd';
import { PlayCircleOutlined, HeartOutlined, HeartFilled, InfoCircleOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ROUTES } from '@config';
import { formatCurrency } from '@/utils';
import { useGenres } from '@/hooks/useGenres';
import type { Movie } from '@/types';
import '../../styles/MovieCard.css';

const { Meta } = Card;

interface MovieCardProps {
    movie: Movie;
}

const MovieCard = ({ movie }: MovieCardProps) => {
    const movieDetailPath = ROUTES.MOVIE_DETAIL.replace(':id', String(movie.id));
    const { getGenreNames } = useGenres();
    const genreText = getGenreNames(movie.genreIds);
    const navigate = useNavigate();
    const [isFavorite, setIsFavorite] = useState(false);

    const handleFavoriteClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsFavorite(!isFavorite);
        message.success(isFavorite ? 'Đã xóa khỏi danh sách yêu thích' : 'Đã thêm vào danh sách yêu thích');
    };

    const handleInfoClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        navigate(movieDetailPath);
    };

    const handlePlayClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        navigate(movieDetailPath);
    };

    return (
        <Card
            hoverable
            className="movie-card"
            style={{ background: 'transparent', border: 'none', height: 'auto' }}
            cover={
                <div className="movie-card-cover">
                    <img alt={movie.title} src={movie.poster} />
                    <div className="movie-card-overlay">
                        <div className="movie-card-actions">
                            <Button
                                type="text"
                                shape="circle"
                                size="large"
                                icon={isFavorite ? <HeartFilled /> : <HeartOutlined />}
                                className="action-button favorite-button"
                                onClick={handleFavoriteClick}
                            />
                            <Button className="button-play" onClick={handlePlayClick}>
                                <i className="fa-solid fa-play"></i>
                            </Button>
                            <Button
                                type="text"
                                shape="circle"
                                size="large"
                                icon={<InfoCircleOutlined />}
                                className="action-button info-button"
                                onClick={handleInfoClick}
                            />
                        </div>
                    </div>
                </div>
            }
        >
            <Link to={movieDetailPath} className='movie-card-body-link'>
                <Meta
                    description={
                        <div className="movie-info">
                            <span className='movie-info-text'>{genreText}</span>
                            <span className='movie-info-text'>{movie.releaseDate}</span>
                        </div>
                    }
                />
                <div className="movie-title">{movie.title}</div>
            </Link>
        </Card>
    );
};

export default MovieCard;
