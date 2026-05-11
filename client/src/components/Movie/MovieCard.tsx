import { Card, Tag, Button } from 'antd';
import { PlayCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { ROUTES } from '@config';
import { formatCurrency } from '@utils';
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

  return (
    <Card
      hoverable
      className="movie-card"
      cover={
        <div className="movie-card-cover">
          <img alt={movie.title} src={movie.poster} />
          <div className="movie-card-overlay">
            <Button
              type="primary"
              shape="circle"
              size="large"
              icon={<PlayCircleOutlined />}
              className="play-button"
            />
          </div>
          <Tag color="red" className="movie-rating-tag">
            {movie.rating}
          </Tag>
        </div>
      }
    >
      <Link to={movieDetailPath}>
        <Meta
          title={<div className="movie-title">{movie.title}</div>}
          description={
            <div className="movie-info">
              <div className="movie-genre">
                {genreText || movie.rating} • {movie.language}
              </div>
              <div className="movie-meta">
                <span>
                  <ClockCircleOutlined /> {movie.duration} phút
                </span>
              </div>
              <div className="movie-price">
                Từ {formatCurrency(75000)}
              </div>
            </div>
          }
        />
      </Link>
      <div className="movie-card-actions">
        <Link to={movieDetailPath}>
          <Button type="primary" block>
            Đặt vé
          </Button>
        </Link>
      </div>
    </Card>
  );
};

export default MovieCard;
