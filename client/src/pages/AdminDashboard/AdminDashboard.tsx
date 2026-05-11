import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Table, Typography, Tag } from 'antd';
import {
    UserOutlined,
    VideoCameraOutlined,
    FileDoneOutlined,
    DollarOutlined,
    TrophyOutlined,
    HomeOutlined,
} from '@ant-design/icons';
import { moviesApi, bookingsApi } from '@routes/services';
import { formatCurrency } from '@utils';
import type { Booking, Movie } from '@/types';
import '../../styles/AdminDashboard.css';

const { Title } = Typography;

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalMovies: 0,
        totalBookings: 0,
        totalRevenue: 0,
        totalUsers: 0,
    });
    const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
    const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [moviesRes, bookingsRes] = await Promise.all([
                moviesApi.getAll(),
                bookingsApi.getAll(),
            ]);

            const movies = moviesRes.data || [];
            const bookings = bookingsRes.data || [];

            // Calculate stats
            const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);

            setStats({
                totalMovies: movies.length,
                totalBookings: bookings.length,
                totalRevenue,
                totalUsers: 150, // Mock
            });

            // Recent bookings
            const recent = bookings
                .sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime())
                .slice(0, 10);
            setRecentBookings(recent);

            // Popular movies
            const popular = movies
                .sort((a, b) => (b.views || 0) - (a.views || 0))
                .slice(0, 5);
            setPopularMovies(popular);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const bookingColumns = [
        {
            title: 'Mã đặt vé',
            dataIndex: 'bookingCode',
            key: 'bookingCode',
        },
        {
            title: 'Ghế',
            dataIndex: 'seatIds',
            key: 'seatIds',
            render: (seats: string[]) => seats?.join(', '),
        },
        {
            title: 'Tổng tiền',
            dataIndex: 'totalPrice',
            key: 'totalPrice',
            render: (price: number) => formatCurrency(price),
        },
        {
            title: 'Trạng thái',
            dataIndex: 'bookingStatus',
            key: 'bookingStatus',
            render: (status: string) => {
                const colors: Record<string, string> = {
                    pending: 'warning',
                    confirmed: 'success',
                    cancelled: 'error',
                    expired: 'default',
                };
                return <Tag color={colors[status] || 'default'}>{status}</Tag>;
            },
        },
    ];

    const movieColumns = [
        {
            title: 'Phim',
            dataIndex: 'title',
            key: 'title',
        },
        {
            title: 'Thời lượng',
            dataIndex: 'duration',
            key: 'duration',
            render: (duration: number) => `${duration} phút`,
        },
        {
            title: 'Lượt xem',
            dataIndex: 'views',
            key: 'views',
            render: (views: number) => views?.toLocaleString() || 0,
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <Tag color={status === 'now-showing' ? 'success' : 'default'}>
                    {status === 'now-showing' ? 'Đang chiếu' : 'Sắp chiếu'}
                </Tag>
            ),
        },
    ];

    return (
        <div className="admin-dashboard">
            <div className="dashboard-header">
                <Title level={2}>
                    <HomeOutlined /> Dashboard
                </Title>
            </div>

            <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Tổng phim"
                            value={stats.totalMovies}
                            prefix={<VideoCameraOutlined />}
                            valueStyle={{ color: '#e50914' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Tổng đặt vé"
                            value={stats.totalBookings}
                            prefix={<FileDoneOutlined />}
                            valueStyle={{ color: '#52c41a' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Doanh thu"
                            value={stats.totalRevenue}
                            prefix={<DollarOutlined />}
                            formatter={(value) => formatCurrency(Number(value))}
                            valueStyle={{ color: '#faad14' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Người dùng"
                            value={stats.totalUsers}
                            prefix={<UserOutlined />}
                            valueStyle={{ color: '#1890ff' }}
                        />
                    </Card>
                </Col>
            </Row>

            <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                <Col xs={24} lg={14}>
                    <Card title="Đặt vé gần đây" loading={loading}>
                        <Table
                            columns={bookingColumns}
                            dataSource={recentBookings}
                            rowKey="id"
                            pagination={false}
                        />
                    </Card>
                </Col>
                <Col xs={24} lg={10}>
                    <Card title={<><TrophyOutlined /> Phim phổ biến</>} loading={loading}>
                        <Table
                            columns={movieColumns}
                            dataSource={popularMovies}
                            rowKey="id"
                            pagination={false}
                        />
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default AdminDashboard;
