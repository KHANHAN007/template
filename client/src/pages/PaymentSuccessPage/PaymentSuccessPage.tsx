import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Result, Button, Card, Descriptions, Typography, message } from 'antd';
import { CheckCircleOutlined, HomeOutlined, FileDoneOutlined, DownloadOutlined } from '@ant-design/icons';
import { formatCurrency, formatDateTime } from '@utils';
import { ROUTES } from '@config';
import { generateTicketPDF } from '@/utils/pdfGenerator';
import { moviesApi, showtimesApi, theatersApi } from '@routes/services';
import type { Movie, Showtime, Theater } from '@/types';
import '../../styles/PaymentSuccessPage.css';

const { Title, Text, Paragraph } = Typography;

const PaymentSuccessPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const booking = location.state?.booking;
  const [loading, setLoading] = useState(false);
  const [movie, setMovie] = useState<Movie | null>(null);
  const [showtime, setShowtime] = useState<Showtime | null>(null);
  const [theater, setTheater] = useState<Theater | null>(null);

  useEffect(() => {
    if (!booking) {
      navigate(ROUTES.HOME);
    } else {
      fetchTicketData();
    }
  }, [booking, navigate]);

  const fetchTicketData = async () => {
    if (!booking?.showtimeId) return;

    try {
      const showtimeRes = await showtimesApi.getById(booking.showtimeId);
      const showtimeData = showtimeRes.data;
      setShowtime(showtimeData);

      const [movieRes, theaterRes] = await Promise.all([
        moviesApi.getById(showtimeData.movieId),
        theatersApi.getById(showtimeData.theaterId),
      ]);

      setMovie(movieRes.data);
      setTheater(theaterRes.data);
    } catch (error) {
      console.error('Error fetching ticket data:', error);
    }
  };

  const handleDownloadTicket = async () => {
    if (!booking || !movie || !showtime || !theater) {
      message.error('Không thể tải vé. Vui lòng thử lại sau');
      return;
    }

    try {
      setLoading(true);
      await generateTicketPDF({
        booking,
        movie,
        showtime,
        theater,
        seatNumbers: booking.seatIds || [],
      });
      message.success('Đã tải vé thành công!');
    } catch (error) {
      message.error('Không thể tải vé PDF');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!booking) {
    return null;
  }

  return (
    <div className="payment-success-page">
      <div className="success-container">
        <Card className="success-card">
          <Result
            status="success"
            icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
            title={
              <Title level={2} style={{ color: '#fff' }}>
                Đặt vé thành công!
              </Title>
            }
            subTitle={
              <Paragraph style={{ color: 'rgba(255,255,255,0.65)', fontSize: 16 }}>
                Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi.
                Mã đặt vé và thông tin chi tiết đã được gửi về email của bạn.
              </Paragraph>
            }
          />

          <div className="booking-code-section">
            <Text style={{ fontSize: 16, color: 'rgba(255,255,255,0.85)' }}>
              Mã đặt vé:
            </Text>
            <Title level={3} style={{ color: '#e50914', margin: '8px 0' }}>
              {booking.bookingCode}
            </Title>
            <Text type="secondary">
              Vui lòng lưu lại mã này để làm thủ tục tại quầy
            </Text>
          </div>

          <Card className="booking-details-card" title="Chi tiết đặt vé">
            <Descriptions column={1} className="booking-descriptions">
              <Descriptions.Item label="Mã đặt vé">
                <Text strong>{booking.bookingCode}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Thời gian đặt">
                {formatDateTime(booking.bookingDate)}
              </Descriptions.Item>
              <Descriptions.Item label="Ghế đã chọn">
                {booking.seatIds?.join(', ')}
              </Descriptions.Item>
              <Descriptions.Item label="Phương thức thanh toán">
                {booking.paymentMethod}
              </Descriptions.Item>
              <Descriptions.Item label="Tổng tiền">
                <Text strong style={{ color: '#e50914', fontSize: 18 }}>
                  {formatCurrency(booking.totalPrice)}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Text type="success">Đã thanh toán</Text>
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <div className="success-actions">
            <Button
              type="default"
              size="large"
              icon={<DownloadOutlined />}
              onClick={handleDownloadTicket}
              loading={loading}
              disabled={!movie || !showtime || !theater}
            >
              Tải vé PDF
            </Button>
            <Button
              type="default"
              size="large"
              icon={<HomeOutlined />}
              onClick={() => navigate(ROUTES.HOME)}
            >
              Về trang chủ
            </Button>
            <Button
              type="primary"
              size="large"
              icon={<FileDoneOutlined />}
              onClick={() => navigate(ROUTES.MY_BOOKINGS)}
            >
              Xem vé của tôi
            </Button>
          </div>

          <div className="success-note">
            <Paragraph style={{ color: 'rgba(255,255,255,0.65)', margin: 0 }}>
              📧 Email xác nhận đã được gửi đến địa chỉ email của bạn
              <br />
              🎫 Vui lòng đến rạp trước giờ chiếu 15 phút để làm thủ tục
              <br />
              ❌ Vé đã mua không thể đổi hoặc hoàn trả
            </Paragraph>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default PaymentSuccessPage;
