import { useState, useEffect } from 'react';
import { Card, Row, Col, Tabs, Button, Empty, Spin, Tag } from 'antd';
import { ClockCircleOutlined, EnvironmentOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { theatersApi, showtimesApi } from '@routes/services';
import { useBookingStore } from '@routes/stores';
import { useNavigate } from 'react-router-dom';
import type { Theater, Showtime } from '../../types';

interface ShowtimeSelectorProps {
    movieId: number;
}

const ShowtimeSelector = ({ movieId }: ShowtimeSelectorProps) => {
    const navigate = useNavigate();
    const { setTheater, setShowtime } = useBookingStore();

    const [theaters, setTheaters] = useState<Theater[]>([]);
    const [showtimes, setShowtimes] = useState<Showtime[]>([]);
    const [selectedDate, setSelectedDate] = useState<string>(dayjs().format('YYYY-MM-DD'));
    const [loading, setLoading] = useState(false);
    const [selectedCity, setSelectedCity] = useState<string>('Hà Nội');

    // Get next 7 days
    const dates = Array.from({ length: 7 }, (_, i) => {
        const date = dayjs().add(i, 'days');
        return {
            date: date.format('YYYY-MM-DD'),
            display: i === 0 ? 'Hôm nay' : i === 1 ? 'Ngày mai' : date.format('DD/MM'),
            dayOfWeek: date.format('dddd'),
        };
    });

    // Load theaters and showtimes
    useEffect(() => {
        loadTheaters();
    }, [selectedCity]);

    useEffect(() => {
        if (theaters.length > 0) {
            loadShowtimes();
        }
    }, [selectedDate, theaters, movieId]);

    const loadTheaters = async () => {
        try {
            setLoading(true);
            const res = await theatersApi.getByCity(selectedCity);
            setTheaters(res.data);
        } catch (error) {
            console.error('Error loading theaters:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadShowtimes = async () => {
        try {
            setLoading(true);
            const res = await showtimesApi.getByMovie(movieId, { date: selectedDate });
            setShowtimes(res.data);
        } catch (error) {
            console.error('Error loading showtimes:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectShowtime = (showtime: Showtime, theater: Theater) => {
        setTheater(theater);
        setShowtime(showtime);
        navigate(`/booking/${showtime.id}`);
    };

    const getShowtimesByTheater = (theaterId: number) => {
        return showtimes.filter(st => st.theaterId === theaterId);
    };

    const getFormatTag = (format: string) => {
        const colors: Record<string, string> = {
            '2D': 'default',
            '3D': 'blue',
            'IMAX': 'gold',
            '4DX': 'purple',
        };
        return <Tag color={colors[format] || 'default'}>{format}</Tag>;
    };

    return (
        <div style={{ padding: '24px 0' }}>
            <h2>Chọn Suất Chiếu</h2>

            {/* City Tabs */}
            <Tabs
                activeKey={selectedCity}
                onChange={setSelectedCity}
                items={[
                    { key: 'Hà Nội', label: 'Hà Nội' },
                    { key: 'TP. Hồ Chí Minh', label: 'TP. Hồ Chí Minh' },
                ]}
            />

            {/* Date Selection */}
            <div style={{ marginBottom: '24px', overflowX: 'auto' }}>
                <Row gutter={[8, 8]}>
                    {dates.map((d) => (
                        <Col key={d.date}>
                            <Button
                                type={selectedDate === d.date ? 'primary' : 'default'}
                                onClick={() => setSelectedDate(d.date)}
                                style={{ minWidth: '100px' }}
                            >
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontWeight: 'bold' }}>{d.display}</div>
                                    <div style={{ fontSize: '12px' }}>{d.dayOfWeek}</div>
                                </div>
                            </Button>
                        </Col>
                    ))}
                </Row>
            </div>

            {/* Theaters and Showtimes */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                    <Spin size="large" />
                </div>
            ) : theaters.length === 0 ? (
                <Empty description="Không có rạp chiếu trong khu vực này" />
            ) : (
                <div>
                    {theaters.map((theater) => {
                        const theaterShowtimes = getShowtimesByTheater(theater.id);

                        if (theaterShowtimes.length === 0) return null;

                        return (
                            <Card
                                key={theater.id}
                                style={{ marginBottom: '16px' }}
                                title={
                                    <div>
                                        <div style={{ fontWeight: 'bold', fontSize: '16px' }}>
                                            {theater.name}
                                        </div>
                                        <div style={{ fontSize: '14px', color: '#888', fontWeight: 'normal' }}>
                                            <EnvironmentOutlined /> {theater.address}
                                        </div>
                                    </div>
                                }
                            >
                                <Row gutter={[12, 12]}>
                                    {theaterShowtimes.map((showtime) => (
                                        <Col key={showtime.id} xs={12} sm={8} md={6} lg={4}>
                                            <Button
                                                type="default"
                                                block
                                                onClick={() => handleSelectShowtime(showtime, theater)}
                                                disabled={showtime.availableSeats === 0}
                                                style={{
                                                    height: 'auto',
                                                    padding: '12px 8px',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'center',
                                                }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                                                    <ClockCircleOutlined style={{ marginRight: '4px' }} />
                                                    <strong>{showtime.time}</strong>
                                                </div>
                                                <div style={{ fontSize: '12px' }}>
                                                    {getFormatTag(showtime.format)}
                                                </div>
                                                <div style={{ fontSize: '11px', color: '#888' }}>
                                                    {showtime.availableSeats} ghế trống
                                                </div>
                                            </Button>
                                        </Col>
                                    ))}
                                </Row>
                            </Card>
                        );
                    })}

                    {theaters.every(t => getShowtimesByTheater(t.id).length === 0) && (
                        <Empty description="Không có suất chiếu trong ngày này" />
                    )}
                </div>
            )}
        </div>
    );
};

export default ShowtimeSelector;
