// LEGACY REACT COMPONENT
// Convert this to Thymeleaf template
// DO NOT use React in final system

import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Row,
  Col,
  Typography,
  Button,
  Spin,
  message,
  Modal,
} from 'antd';
import {
  ClockCircleOutlined,
  CalendarOutlined,
  PlayCircleOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import ShowtimeSelector from '@components/Booking/ShowtimeSelector';
import { moviesApi } from '@services/api/movies.api';
import { formatCurrency, formatDate } from '@utils';
import { useGenres } from '@/hooks/useGenres';
import { useBookingStore } from '@routes/stores';
import type { Movie } from '@/types';
import '../styles/MovieDetailPage.css';

const { Title, Text, Paragraph } = Typography;

const MovieDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { getGenreNames } = useGenres();
  const { setMovie: setMovieInStore } = useBookingStore();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [isTrailerModalOpen, setIsTrailerModalOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    fetchMovieData();
  }, [id]);

  const fetchMovieData = async () => {
    try {
      setLoading(true);
      if (!id) return;

      const movieRes = await moviesApi.getById(Number(id));
      setMovie(movieRes.data);
      setMovieInStore(movieRes.data); // Save to booking store
    } catch (error) {
      console.error('Error fetching movie:', error);
      message.error('Không thể tải thông tin phim');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenTrailer = () => {
    setIsTrailerModalOpen(true);
  };

  const handleCloseTrailer = () => {
    setIsTrailerModalOpen(false);
  };

  const getYouTubeEmbedUrl = (url: string) => {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);

    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}?autoplay=1`;
    }

    return url;
  };

  const getAgeRatingDescription = (rating: string) => {
    const ratingDescriptions: { [key: string]: string } = {
      'P': 'P - PHIM ĐƯỢC PHỔ BIẾN ĐẾN NGƯỜI XEM Ở MỌI ĐỘ TUỔI',
      'K': 'K - PHIM ĐƯỢC PHỔ BIẾN ĐẾN NGƯỜI XEM DƯỚI 13 TUỔI VỚI ĐIỀU KIỆN XEM CÙNG CHA MẸ HOẶC NGƯỜI GIÁM HỘ',
      'T13': 'T13 - PHIM ĐƯỢC PHỔ BIẾN ĐẾN NGƯỜI XEM TỪ ĐỦ 13 TUỔI TRỞ LÊN (13+)',
      'T16': 'T16 - PHIM ĐƯỢC PHỔ BIẾN ĐẾN NGƯỜI XEM TỪ ĐỦ 16 TUỔI TRỞ LÊN (16+)',
      'T18': 'T18 - PHIM ĐƯỢC PHỔ BIẾN ĐẾN NGƯỜI XEM TỪ ĐỦ 18 TUỔI TRỞ LÊN (18+)',
      'C': 'C - PHIM KHÔNG PHỔ BIẾN (PHIM CẤM)'
    };
    return ratingDescriptions[rating] || rating;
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
            <div className="movie-header-inner">
              <div className="movie-rating">{movie.rating || 'N/A'}</div>
              <img src={movie.poster} alt={movie.title} className="movie-poster" />
            </div>

            <div className="movie-details">
              <div className='detail-first'>
                <div className="detail-movie-title">
                  {movie.title}
                </div>
                <div className="meta-item movie-format">
                  {movie.screeningFormat}
                </div>
                <div className="meta-item movie-age-rating">
                  {movie.ageRating}
                </div>
              </div>
              <div className="movie-english-title">
                {movie.englishTitle || 'Đang cập nhật'}
              </div>
              <div className="movie-meta">
                <div className="meta-item">
                  {getGenreNames(movie.genreIds) || 'Đang cập nhật'}
                </div>
                <div className="meta-item">
                  {movie.duration} phút
                </div>
                <div className="meta-item">
                  {formatDate(movie.releaseDate)}
                </div>
              </div>
              <div className="meta-item">
                Diễn viên: {movie.cast?.join(', ')}
              </div>
              <div className="meta-item">
                Khởi chiếu: {formatDate(movie.releaseDate)}
              </div>
              <Paragraph className="movie-description">{movie.description}</Paragraph>
              <div className="meta-item age-rating-description">
                Kiểm duyệt: {getAgeRatingDescription(movie.ageRating)}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '10px' }}>
                <a href="#" className='detail-link'>Chi tiết nội dung</a>
                {movie.trailer && (
                  <Button
                    type="primary"
                    size="large"
                    icon={<PlayCircleOutlined />}
                    className="trailer-button"
                    onClick={handleOpenTrailer}
                  >
                    Xem trailer
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Showtimes Section */}
      <div className="showtimes-section">
        <ShowtimeSelector movieId={Number(id)} movie={movie} />
      </div>

      {/* Trailer Modal */}
      <Modal
        open={isTrailerModalOpen}
        onCancel={handleCloseTrailer}
        footer={null}
        width={1000}
        centered
        closeIcon={<CloseOutlined style={{ color: '#fff', fontSize: '20px' }} />}
        className="trailer-modal"
        styles={{
          body: { padding: 0, backgroundColor: '#000' },
        }}
        destroyOnHidden
      >
        {movie?.trailer && isTrailerModalOpen && (
          <div className="trailer-container">
            <iframe
              width="100%"
              height="560"
              src={getYouTubeEmbedUrl(movie.trailer)}
              title="Movie Trailer"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MovieDetailPage;
