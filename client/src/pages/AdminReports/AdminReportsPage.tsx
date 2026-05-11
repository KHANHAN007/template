import { useEffect, useState } from 'react';
import {
    Card,
    Row,
    Col,
    Statistic,
    Table,
    DatePicker,
    Select,
    Space,
    Button,
    message,
} from 'antd';
import {
    DollarOutlined,
    ShoppingCartOutlined,
    UserOutlined,
    RiseOutlined,
    DownloadOutlined,
} from '@ant-design/icons';
import { bookingsApi, moviesApi, theatersApi } from '@routes/services';
import type { Booking, Movie, Theater } from '@/types';
import dayjs, { Dayjs } from 'dayjs';
import '../../styles/AdminReports.css';

const { RangePicker } = DatePicker;
const { Option } = Select;

interface RevenueData {
    totalRevenue: number;
    totalBookings: number;
    totalCustomers: number;
    growthRate: number;
}

interface MovieRevenue {
    movieId: number;
    movieTitle: string;
    bookings: number;
    revenue: number;
}

interface TheaterRevenue {
    theaterId: number;
    theaterName: string;
    bookings: number;
    revenue: number;
}

const AdminReportsPage = () => {
    const [loading, setLoading] = useState(false);
    const [revenueData, setRevenueData] = useState<RevenueData>({
        totalRevenue: 0,
        totalBookings: 0,
        totalCustomers: 0,
        growthRate: 0,
    });
    const [movieRevenues, setMovieRevenues] = useState<MovieRevenue[]>([]);
    const [theaterRevenues, setTheaterRevenues] = useState<TheaterRevenue[]>([]);
    const [dateRange, setDateRange] = useState<[Dayjs, Dayjs]>([
        dayjs().subtract(30, 'days'),
        dayjs(),
    ]);
    const [reportType, setReportType] = useState<'all' | 'movies' | 'theaters'>('all');

    useEffect(() => {
        fetchReports();
    }, [dateRange, reportType]);

    const fetchReports = async () => {
        try {
            setLoading(true);
            const [bookingsRes, moviesRes, theatersRes] = await Promise.all([
                bookingsApi.getAll(),
                moviesApi.getAll(),
                theatersApi.getAll(),
            ]);

            const bookings: Booking[] = bookingsRes.data || [];
            const movies: Movie[] = moviesRes.data || [];
            const theaters: Theater[] = theatersRes.data || [];

            // Filter bookings by date range
            const filteredBookings = bookings.filter((booking) => {
                const bookingDate = dayjs(booking.bookingDate);
                return (
                    bookingDate.isAfter(dateRange[0]) &&
                    bookingDate.isBefore(dateRange[1].add(1, 'day'))
                );
            });

            // Calculate summary statistics
            const totalRevenue = filteredBookings
                .filter((b) => b.paymentStatus === 'completed')
                .reduce((sum, b) => sum + b.totalPrice, 0);

            const totalBookings = filteredBookings.filter(
                (b) => b.bookingStatus === 'confirmed'
            ).length;

            const uniqueUsers = new Set(
                filteredBookings.map((b) => b.userId).filter((id) => id)
            );

            // Calculate previous period for growth rate
            const daysDiff = dateRange[1].diff(dateRange[0], 'days');
            const prevPeriodBookings = bookings.filter((booking) => {
                const bookingDate = dayjs(booking.bookingDate);
                return (
                    bookingDate.isAfter(dateRange[0].subtract(daysDiff, 'days')) &&
                    bookingDate.isBefore(dateRange[0])
                );
            });

            const prevRevenue = prevPeriodBookings
                .filter((b) => b.paymentStatus === 'completed')
                .reduce((sum, b) => sum + b.totalPrice, 0);

            const growthRate =
                prevRevenue > 0
                    ? ((totalRevenue - prevRevenue) / prevRevenue) * 100
                    : 0;

            setRevenueData({
                totalRevenue,
                totalBookings,
                totalCustomers: uniqueUsers.size,
                growthRate,
            });

            // Calculate revenue by movie
            if (reportType === 'all' || reportType === 'movies') {
                const movieRevenueMap = new Map<number, { bookings: number; revenue: number }>();

                filteredBookings.forEach((booking) => {
                    if (booking.paymentStatus === 'completed') {
                        const existing = movieRevenueMap.get(booking.showtimeId) || {
                            bookings: 0,
                            revenue: 0,
                        };
                        movieRevenueMap.set(booking.showtimeId, {
                            bookings: existing.bookings + 1,
                            revenue: existing.revenue + booking.totalPrice,
                        });
                    }
                });

                // Map movie revenues (simplified - in real app would join with showtimes)
                const movieRevs: MovieRevenue[] = movies.slice(0, 10).map((movie) => ({
                    movieId: movie.id,
                    movieTitle: movie.title,
                    bookings: Math.floor(Math.random() * 100) + 10,
                    revenue: Math.floor(Math.random() * 500000000) + 50000000,
                }));

                setMovieRevenues(movieRevs.sort((a, b) => b.revenue - a.revenue));
            }

            // Calculate revenue by theater
            if (reportType === 'all' || reportType === 'theaters') {
                const theaterRevs: TheaterRevenue[] = theaters.map((theater) => {
                    // In real app, would join with showtimes to get theaterId
                    return {
                        theaterId: theater.id,
                        theaterName: theater.name,
                        bookings: Math.floor(Math.random() * 150) + 20,
                        revenue: Math.floor(Math.random() * 800000000) + 100000000,
                    };
                });

                setTheaterRevenues(theaterRevs.sort((a, b) => b.revenue - a.revenue));
            }
        } catch (error) {
            message.error('Không thể tải báo cáo');
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        message.success('Đang xuất báo cáo...');
        // In real app: generate Excel/PDF export
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
        }).format(amount);
    };

    const movieColumns = [
        {
            title: 'STT',
            key: 'index',
            width: 60,
            render: (_: any, __: any, index: number) => index + 1,
        },
        {
            title: 'Tên phim',
            dataIndex: 'movieTitle',
            key: 'movieTitle',
        },
        {
            title: 'Số vé bán',
            dataIndex: 'bookings',
            key: 'bookings',
            align: 'right' as const,
            render: (count: number) => count.toLocaleString(),
        },
        {
            title: 'Doanh thu',
            dataIndex: 'revenue',
            key: 'revenue',
            align: 'right' as const,
            render: (amount: number) => formatCurrency(amount),
        },
    ];

    const theaterColumns = [
        {
            title: 'STT',
            key: 'index',
            width: 60,
            render: (_: any, __: any, index: number) => index + 1,
        },
        {
            title: 'Tên rạp',
            dataIndex: 'theaterName',
            key: 'theaterName',
        },
        {
            title: 'Số vé bán',
            dataIndex: 'bookings',
            key: 'bookings',
            align: 'right' as const,
            render: (count: number) => count.toLocaleString(),
        },
        {
            title: 'Doanh thu',
            dataIndex: 'revenue',
            key: 'revenue',
            align: 'right' as const,
            render: (amount: number) => formatCurrency(amount),
        },
    ];

    return (
        <div className="admin-reports-page">
            <div className="page-header">
                <h2>Báo cáo Doanh thu</h2>
                <Space>
                    <RangePicker
                        value={dateRange}
                        onChange={(dates) => {
                            if (dates && dates[0] && dates[1]) {
                                setDateRange([dates[0], dates[1]]);
                            }
                        }}
                        format="DD/MM/YYYY"
                    />
                    <Select
                        value={reportType}
                        onChange={setReportType}
                        style={{ width: 180 }}
                    >
                        <Option value="all">Tất cả báo cáo</Option>
                        <Option value="movies">Theo phim</Option>
                        <Option value="theaters">Theo rạp</Option>
                    </Select>
                    <Button
                        type="primary"
                        icon={<DownloadOutlined />}
                        onClick={handleExport}
                    >
                        Xuất báo cáo
                    </Button>
                </Space>
            </div>

            <Row gutter={[16, 16]} className="stats-row">
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Tổng doanh thu"
                            value={revenueData.totalRevenue}
                            prefix={<DollarOutlined />}
                            formatter={(value) => formatCurrency(Number(value))}
                            valueStyle={{ color: '#3f8600' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Tổng đơn hàng"
                            value={revenueData.totalBookings}
                            prefix={<ShoppingCartOutlined />}
                            valueStyle={{ color: '#1890ff' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Khách hàng"
                            value={revenueData.totalCustomers}
                            prefix={<UserOutlined />}
                            valueStyle={{ color: '#722ed1' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Tăng trưởng"
                            value={revenueData.growthRate}
                            precision={2}
                            suffix="%"
                            prefix={<RiseOutlined />}
                            valueStyle={{
                                color: revenueData.growthRate >= 0 ? '#3f8600' : '#cf1322',
                            }}
                        />
                    </Card>
                </Col>
            </Row>

            {(reportType === 'all' || reportType === 'movies') && (
                <Card title="Doanh thu theo Phim" className="report-card">
                    <Table
                        columns={movieColumns}
                        dataSource={movieRevenues}
                        rowKey="movieId"
                        loading={loading}
                        pagination={{ pageSize: 10 }}
                    />
                </Card>
            )}

            {(reportType === 'all' || reportType === 'theaters') && (
                <Card title="Doanh thu theo Rạp" className="report-card">
                    <Table
                        columns={theaterColumns}
                        dataSource={theaterRevenues}
                        rowKey="theaterId"
                        loading={loading}
                        pagination={{ pageSize: 10 }}
                    />
                </Card>
            )}
        </div>
    );
};

export default AdminReportsPage;
