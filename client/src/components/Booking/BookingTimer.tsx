import { useEffect, useState } from 'react';
import { Alert, Progress } from 'antd';
import { ClockCircleOutlined } from '@ant-design/icons';
import { useBookingStore } from '@routes/stores';
import { useNavigate } from 'react-router-dom';

const BookingTimer = () => {
    const navigate = useNavigate();
    const { getRemainingTime, isBookingExpired, clearBooking } = useBookingStore();
    const [remainingTime, setRemainingTime] = useState(getRemainingTime());

    useEffect(() => {
        const interval = setInterval(() => {
            const time = getRemainingTime();
            setRemainingTime(time);

            // Check if booking expired
            if (isBookingExpired()) {
                clearBooking();
                clearInterval(interval);
                alert('Hết thời gian giữ ghế! Vui lòng chọn lại.');
                navigate('/movies');
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [getRemainingTime, isBookingExpired, clearBooking, navigate]);

    // Format time as MM:SS
    const formatTime = (ms: number) => {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    // Calculate progress percentage (10 minutes = 100%)
    const totalTime = 10 * 60 * 1000; // 10 minutes in ms
    const progressPercent = (remainingTime / totalTime) * 100;

    // Determine color based on remaining time
    const getProgressColor = () => {
        if (progressPercent > 50) return '#52c41a'; // green
        if (progressPercent > 25) return '#faad14'; // orange
        return '#ff4d4f'; // red
    };

    if (remainingTime === 0) return null;

    return (
        <div style={{ marginBottom: '16px' }}>
            <Alert
                message={
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span>
                            <ClockCircleOutlined /> Thời gian giữ ghế: <strong>{formatTime(remainingTime)}</strong>
                        </span>
                    </div>
                }
                type={progressPercent > 25 ? 'info' : 'warning'}
                showIcon
                style={{ marginBottom: '8px' }}
            />
            <Progress
                percent={progressPercent}
                showInfo={false}
                strokeColor={getProgressColor()}
                strokeWidth={8}
            />
        </div>
    );
};

export default BookingTimer;
