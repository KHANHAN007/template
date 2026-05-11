import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Row,
  Col,
  Typography,
  Button,
  Spin,
  message,
} from 'antd';
import {
  ClockCircleOutlined,
  CalendarOutlined,
  PlayCircleOutlined,
} from '@ant-design/icons';
import ShowtimeSelector from '@components/Booking/ShowtimeSelector';
import { moviesApi } from '@routes/services';
import { formatCurrency, formatDate } from '@utils';
import { useGenres } from '@/hooks/useGenres';
import type { Movie } from '@/types';
import '../../styles/MovieDetailPage.css';

const { Title, Text, Paragraph } = Typography;

const MovieDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { getGenreNames } = useGenres();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMovieData();
  }, [id]);

  const fetchMovieData = async () => {
    try {
      setLoading(true);
      if (!id) return;

      const movieRes = await moviesApi.getById(Number(id));
      setMovie(movieRes.data);
    } catch (error) {
      console.error('Error fetching movie:', error);
      message.error('Không thể tải thông tin phim');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    );
  }

  if (!movie) {
    return <div>Không tìm thấy phim</div>;
  }

  return (
    <div className="movie-detail-page">
      {/* Movie Header */}
      <div
        className="movie-header"
        style={{ backgroundImage: `url(${movie.banner || movie.poster})` }}
      >
        <div className="movie-header-overlay">
          <div className="movie-header-content">
            <Row gutter={32}>
              <Col xs={24} md={8}>
                <img src={movie.poster} alt={movie.title} className="movie-poster" />
              </Col>

              <Col xs={24} md={16}>
                <Title level={1} className="movie-title">
                  {movie.title}
                </Title>

                <div className="movie-meta">
                  <div className="meta-item">
                    <ClockCircleOutlined /> {movie.duration} phút
                  </div>
                  <div className="meta-item">
                    <CalendarOutlined /> {formatDate(movie.releaseDate)}
                  </div>
                  <div className="meta-item">Ngôn ngữ: {movie.language}</div>
                </div>

                <Paragraph className="movie-description">{movie.description}</Paragraph>

                <div className="movie-info-grid">
                  <div>
                    <Text strong>Thể loại:</Text>
                    <br />
                    <Text>{getGenreNames(movie.genreIds) || 'Đang cập nhật'}</Text>
                  </div>
                  <div>
                    <Text strong>Đạo diễn:</Text>
                    <br />
                    <Text>{movie.director}</Text>
                  </div>
                  <div>
                    <Text strong>Diễn viên:</Text>
                    <br />
                    <Text>{movie.cast?.join(', ')}</Text>
                  </div>
                  <div>
                    <Text strong>Ngôn ngữ:</Text>
                    <br />
                    <Text>{movie.language}</Text>
                  </div>
                </div>

                <div className="movie-price-info">
                  <Text strong>Giá vé:</Text>
                  <div className="price-list">
                    <div>Ghế thường: {formatCurrency(75000)} (Thứ 2-5)</div>
                    <div>Ghế VIP: {formatCurrency(95000)} (Thứ 2-5)</div>
                    <div>Ghế đôi: {formatCurrency(180000)} (Thứ 2-5)</div>
                  </div>
                </div>

                {movie.trailer && (
                  <Button
                    type="primary"
                    size="large"
                    icon={<PlayCircleOutlined />}
                    className="trailer-button"
                  >
                    Xem trailer
                  </Button>
                )}
              </Col>
            </Row>
          </div>
        </div>
      </div>

      {/* Showtimes Section */}
      <div className="showtimes-section">
        <Title level={2}>Chọn suất chiếu</Title>

        {/* Use ShowtimeSelector component */}
        <ShowtimeSelector movieId={Number(id)} />
      </div>
    </div>
  );
};

export default MovieDetailPage;
