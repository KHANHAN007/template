import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Form,
  Radio,
  Button,
  Typography,
  Divider,
  Space,
  Steps,
  message,
  Row,
  Col,
} from 'antd';
import {
  CheckCircleOutlined,
  CreditCardOutlined,
  MobileOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { useBookingStore } from '@routes/stores';
import { bookingsApi, paymentsApi } from '@routes/services';
import { formatCurrency } from '@utils';
import { PAYMENT_METHODS } from '@constants';
import { ROUTES } from '@config';
import '../../styles/PaymentPage.css';

const { Title, Text } = Typography;
const { Step } = Steps;

const PaymentPage = () => {
  const navigate = useNavigate();
  const { getBookingData, clearBooking } = useBookingStore();
  const bookingData = getBookingData();

  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  if (!bookingData.showtime || !bookingData.seats || bookingData.seats.length === 0) {
    message.warning('Vui lòng chọn ghế trước khi thanh toán');
    navigate(ROUTES.HOME);
    return null;
  }

  const handlePayment = async (values: any) => {
    try {
      setLoading(true);

      // Create booking
      const bookingPayload = {
        showtimeId: bookingData.showtime!.id,
        seatIds: bookingData.seats.map((s: any) => s.id),
        totalPrice: bookingData.totalPrice,
        paymentMethod: values.paymentMethod,
        bookingStatus: 'confirmed' as const,
        paymentStatus: 'completed' as const,
        bookingDate: new Date().toISOString(),
        bookingCode: `BK${Date.now()}`,
      };

      const bookingRes = await bookingsApi.create(bookingPayload);
      const booking = bookingRes.data;

      // Create payment
      const paymentPayload = {
        bookingId: booking.id,
        method: values.paymentMethod,
        amount: bookingData.totalPrice,
        status: 'completed' as const,
        transactionId: `TXN${Date.now()}`,
        paymentDate: new Date().toISOString(),
      };

      await paymentsApi.create(paymentPayload);

      message.success('Đặt vé thành công!');
      clearBooking();
      navigate(ROUTES.PAYMENT_SUCCESS, { state: { booking } });
    } catch (error) {
      console.error('Payment error:', error);
      message.error('Thanh toán thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const paymentOptions = [
    {
      value: PAYMENT_METHODS.VNPAY,
      label: 'VnPay',
      icon: <CreditCardOutlined />,
      description: 'Thanh toán qua VnPay',
    },
    {
      value: PAYMENT_METHODS.MOMO,
      label: 'MoMo',
      icon: <MobileOutlined />,
      description: 'Ví điện tử MoMo',
    },
    {
      value: PAYMENT_METHODS.VIETTEL_MONEY,
      label: 'Viettel Money',
      icon: <WalletOutlined />,
      description: 'Ví Viettel Money',
    },
    {
      value: PAYMENT_METHODS.PAYOO,
      label: 'Payoo',
      icon: <CreditCardOutlined />,
      description: 'Thanh toán qua Payoo',
    },
  ];

  return (
    <div className="payment-page">
      <div className="payment-container">
        <Steps current={1} className="payment-steps">
          <Step title="Chọn ghế" />
          <Step title="Thanh toán" />
          <Step title="Hoàn thành" />
        </Steps>

        <Row gutter={24} style={{ marginTop: 32 }}>
          <Col xs={24} lg={16}>
            <Card className="payment-method-card" title="Phương thức thanh toán">
              <Form form={form} layout="vertical" onFinish={handlePayment}>
                <Form.Item
                  name="paymentMethod"
                  rules={[{ required: true, message: 'Vui lòng chọn phương thức thanh toán' }]}
                >
                  <Radio.Group
                    className="payment-options"
                  >
                    {paymentOptions.map((option) => (
                      <Radio.Button
                        key={option.value}
                        value={option.value}
                        className="payment-option"
                      >
                        <div className="payment-option-content">
                          <div className="payment-icon">{option.icon}</div>
                          <div className="payment-info">
                            <div className="payment-label">{option.label}</div>
                            <div className="payment-description">{option.description}</div>
                          </div>
                        </div>
                      </Radio.Button>
                    ))}
                  </Radio.Group>
                </Form.Item>

                <Divider />

                <div className="payment-note">
                  <Text type="secondary">
                    Lưu ý: Sau khi thanh toán thành công, bạn sẽ nhận được mã đặt vé qua email
                    và có thể xem trong mục "Vé của tôi"
                  </Text>
                </div>

                <Form.Item>
                  <Space size="middle" style={{ width: '100%', justifyContent: 'flex-end' }}>
                    <Button size="large" onClick={() => navigate(-1)}>
                      Quay lại
                    </Button>
                    <Button
                      type="primary"
                      size="large"
                      htmlType="submit"
                      loading={loading}
                      icon={<CheckCircleOutlined />}
                    >
                      Xác nhận thanh toán
                    </Button>
                  </Space>
                </Form.Item>
              </Form>
            </Card>
          </Col>

          <Col xs={24} lg={8}>
            <Card className="booking-summary-card" title="Thông tin đặt vé">
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                {/* Movie Info */}
                <div className="summary-section">
                  <Text strong>Phim:</Text>
                  <Text>{bookingData.movie?.title}</Text>
                </div>

                <Divider />

                {/* Cinema & Showtime */}
                <div className="summary-section">
                  <Text strong>Rạp:</Text>
                  <Text>{bookingData.theater?.name}</Text>
                </div>

                <div className="summary-section">
                  <Text strong>Suất chiếu:</Text>
                  <Text>
                    {bookingData.showtime?.time} - {bookingData.showtime?.date}
                  </Text>
                </div>

                <div className="summary-section">
                  <Text strong>Định dạng:</Text>
                  <Text>{bookingData.showtime?.format} - {bookingData.showtime?.language}</Text>
                </div>

                <Divider />

                {/* Seats */}
                <div className="summary-section">
                  <Text strong>Ghế:</Text>
                  <div className="seats-summary">
                    {bookingData.seats?.map((seat: any) => (
                      <div key={seat.id} className="seat-item">
                        <Text>{seat.id}</Text>
                        <Text>{formatCurrency(seat.price)}</Text>
                      </div>
                    ))}
                  </div>
                </div>

                <Divider />

                {/* Total */}
                <div className="total-section">
                  <Text strong style={{ fontSize: 18 }}>
                    Tổng cộng:
                  </Text>
                  <Title level={3} style={{ color: '#e50914', margin: 0 }}>
                    {formatCurrency(bookingData.totalPrice)}
                  </Title>
                </div>
              </Space>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default PaymentPage;
