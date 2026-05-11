import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Row,
  Col,
  Card,
  Button,
  Typography,
  Space,
  Divider,
  Steps,
  message,
  Spin,
} from 'antd';
import { ClockCircleOutlined, EnvironmentOutlined, CheckCircleOutlined } from '@ant-design/icons';
import BookingTimer from '@components/Booking/BookingTimer';
import SeatMap from '@components/Booking/SeatMap';
import { showtimesApi, moviesApi, cinemasApi, seatsApi } from '@routes/services';
import { useBookingStore } from '@routes/stores';
import { formatCurrency } from '@utils';
import { ROUTES } from '@config';
import type { Showtime, Movie, Cinema, Seat } from '@/types';
import '../../styles/BookingPage.css';

const { Title, Text } = Typography;
const { Step } = Steps;

const BookingPage = () => {
  const { showtimeId } = useParams<{ showtimeId: string }>();
  const navigate = useNavigate();
  const { selectedSeats, setShowtime, setMovie, setTheater, totalPrice, startBookingTimer, isBookingExpired } =
    useBookingStore();

  const [showtime, setShowtimeData] = useState<Showtime | null>(null);
  const [movie, setMovieData] = useState<Movie | null>(null);
  const [cinema, setCinemaData] = useState<Cinema | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookingData();
  }, [showtimeId]);

  const fetchBookingData = async () => {
    try {
      setLoading(true);
      if (!showtimeId) return;

      const showtimeRes = await showtimesApi.getById(Number(showtimeId));
      const showtimeData = showtimeRes.data;
      setShowtimeData(showtimeData);
      setShowtime(showtimeData);

      const [movieRes, cinemaRes, seatsRes] = await Promise.all([
        moviesApi.getById(showtimeData.movieId),
        cinemasApi.getById(showtimeData.theaterId),
        seatsApi.getByShowtime(Number(showtimeId)),
      ]);

      setMovieData(movieRes.data);
      setCinemaData(cinemaRes.data);
      setMovie(movieRes.data);
      setTheater(cinemaRes.data);

      // Set seats from API response
      setSeats(seatsRes.data.seats || []);

      // Start 10-minute timer
      startBookingTimer();
    } catch (error) {
      console.error('Error fetching booking data:', error);
      message.error('Không thể tải thông tin đặt vé');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (selectedSeats.length === 0) {
      message.warning('Vui lòng chọn ít nhất 1 ghế');
      return;
    }

    // Check if booking expired
    if (isBookingExpired()) {
      message.error('Hết thời gian giữ ghế. Vui lòng chọn lại.');
      navigate(ROUTES.MOVIES);
      return;
    }

    navigate(ROUTES.PAYMENT);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    );
  }

  if (!showtime || !movie || !cinema) {
    return <div>Không tìm thấy thông tin đặt vé</div>;
  }

  return (
    <div className="booking-page">
      <div className="booking-container">
        {/* Timer */}
        <BookingTimer />

        <Steps current={0} className="booking-steps">
          <Step title="Chọn ghế" />
          <Step title="Thanh toán" />
          <Step title="Hoàn thành" />
        </Steps>

        <Row gutter={24} style={{ marginTop: 32 }}>
          <Col xs={24} lg={16}>
            {/* Use SeatMap component */}
            <SeatMap
              seats={seats}
              rows={10}
            />
          </Col>

          <Col xs={24} lg={8}>
            <Card className="booking-summary-card" title="Thông tin đặt vé">
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                {/* Movie Info */}
                <div className="movie-info">
                  <img src={movie.poster} alt={movie.title} />
                  <div>
                    <Title level={4}>{movie.title}</Title>
                    <Text type="secondary">{movie.rating}</Text>
                  </div>
                </div>

                <Divider />

                {/* Cinema & Showtime Info */}
                <div className="booking-info">
                  <div className="info-item">
                    <EnvironmentOutlined />
                    <div>
                      <Text strong>Rạp chiếu</Text>
                      <br />
                      <Text>{cinema.name}</Text>
                    </div>
                  </div>

                  <div className="info-item">
                    <ClockCircleOutlined />
                    <div>
                      <Text strong>Suất chiếu</Text>
                      <br />
                      <Text>
                        {showtime.time} - {showtime.date}
                      </Text>
                      <br />
                      <Text type="secondary">{showtime.format} - {showtime.language}</Text>
                    </div>
                  </div>
                </div>

                <Divider />

                {/* Selected Seats */}
                <div className="selected-seats-info">
                  <Text strong>Ghế đã chọn:</Text>
                  {selectedSeats.length > 0 ? (
                    <div className="selected-seats-list">
                      {selectedSeats.map((seat) => (
                        <div key={seat.id} className="selected-seat-item">
                          <Text>{seat.id}</Text>
                          <Text>{formatCurrency(seat.price)}</Text>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Text type="secondary">Chưa chọn ghế</Text>
                  )}
                </div>

                <Divider />

                {/* Total */}
                <div className="total-section">
                  <Text strong style={{ fontSize: 18 }}>
                    Tổng cộng:
                  </Text>
                  <Title level={3} style={{ color: '#e50914', margin: 0 }}>
                    {formatCurrency(totalPrice)}
                  </Title>
                </div>

                {/* Actions */}
                <Button
                  type="primary"
                  size="large"
                  block
                  onClick={handleContinue}
                  disabled={selectedSeats.length === 0}
                  icon={<CheckCircleOutlined />}
                >
                  Tiếp tục
                </Button>
              </Space>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default BookingPage;
