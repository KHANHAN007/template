import { useState } from 'react';
import { Modal, Button, Typography, Space, message, Alert } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { bookingsApi } from '@routes/services';
import { formatCurrency } from '@utils';
import type { Booking, Showtime } from '@/types';

const { Text, Paragraph } = Typography;

interface CancelBookingModalProps {
    booking: Booking;
    showtime?: Showtime; // Add showtime data
    visible: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export const CancelBookingModal = ({
    booking,
    showtime,
    visible,
    onClose,
    onSuccess
}: CancelBookingModalProps) => {
    const [loading, setLoading] = useState(false);

    const canCancel = () => {
        if (!showtime) return false;
        const showtimeDate = new Date(`${showtime.date} ${showtime.time}`);
        const now = new Date();
        const hoursDiff = (showtimeDate.getTime() - now.getTime()) / (1000 * 60 * 60);
        return hoursDiff > 2; // Cho phép hủy trước 2 giờ
    };

    const handleCancel = async () => {
        try {
            setLoading(true);
            await bookingsApi.cancel(booking.id);
            message.success('Hủy vé thành công. Tiền sẽ được hoàn lại trong 3-5 ngày làm việc.');
            onSuccess();
        } catch (error) {
            message.error('Không thể hủy vé. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            open={visible}
            onCancel={onClose}
            title={
                <Space>
                    <ExclamationCircleOutlined style={{ color: '#faad14' }} />
                    Xác nhận hủy vé
                </Space>
            }
            footer={[
                <Button key="back" onClick={onClose}>
                    Đóng
                </Button>,
                canCancel() ? (
                    <Button
                        key="cancel"
                        type="primary"
                        danger
                        loading={loading}
                        onClick={handleCancel}
                    >
                        Xác nhận hủy vé
                    </Button>
                ) : null,
            ]}
        >
            {!canCancel() ? (
                <Alert
                    message="Không thể hủy vé"
                    description="Vé chỉ có thể hủy trước giờ chiếu ít nhất 2 giờ"
                    type="error"
                    showIcon
                />
            ) : (
                <Space direction="vertical" size="large" style={{ width: '100%' }}>
                    <Alert
                        message="Chính sách hủy vé"
                        description={
                            <ul style={{ marginBottom: 0, paddingLeft: 20 }}>
                                <li>Phí hủy: 10% giá trị vé</li>
                                <li>Tiền hoàn: {formatCurrency(booking.totalPrice * 0.9)}</li>
                                <li>Thời gian hoàn tiền: 3-5 ngày làm việc</li>
                            </ul>
                        }
                        type="warning"
                        showIcon
                    />

                    <div>
                        <Paragraph>
                            <Text strong>Mã đặt vé:</Text> {booking.bookingCode}
                        </Paragraph>
                        <Paragraph>
                            <Text strong>Ghế:</Text> {booking.seatIds?.join(', ') || 'N/A'}
                        </Paragraph>
                        <Paragraph>
                            <Text strong>Tổng tiền:</Text> {formatCurrency(booking.totalPrice)}
                        </Paragraph>
                    </div>

                    <Paragraph type="secondary" style={{ marginBottom: 0 }}>
                        Bạn có chắc chắn muốn hủy vé này? Hành động này không thể hoàn tác.
                    </Paragraph>
                </Space>
            )}
        </Modal>
    );
};
