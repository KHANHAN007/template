import { useEffect, useState } from 'react';
import { Row, Col, Typography, Card, Spin, Empty, Input, Tag } from 'antd';
import { EnvironmentOutlined, PhoneOutlined, SearchOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { cinemasApi } from '@routes/services';
import type { Theater } from '@/types';
import '../../styles/CinemasPage.css';

const { Title, Text } = Typography;

const CinemasPage = () => {
    const [cinemas, setCinemas] = useState<Theater[]>([]);
    const [filteredCinemas, setFilteredCinemas] = useState<Theater[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchCinemas();
    }, []);

    useEffect(() => {
        filterCinemas();
    }, [cinemas, searchQuery]);

    const fetchCinemas = async () => {
        try {
            setLoading(true);
            const response = await cinemasApi.getAll();
            setCinemas(response.data || []);
        } catch (error) {
            console.error('Error fetching cinemas:', error);
        } finally {
            setLoading(false);
        }
    };

    const filterCinemas = () => {
        if (!searchQuery) {
            setFilteredCinemas(cinemas);
            return;
        }

        const query = searchQuery.toLowerCase();
        const filtered = cinemas.filter(cinema =>
            cinema.name.toLowerCase().includes(query) ||
            cinema.address.toLowerCase().includes(query) ||
            cinema.city.toLowerCase().includes(query)
        );
        setFilteredCinemas(filtered);
    };

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(e.target.value);
    };

    return (
        <div className="cinemas-page">
            <div className="cinemas-header">
                <Title level={2}>Hệ Thống Rạp Chiếu</Title>
                <Text className="cinemas-subtitle">
                    Khám phá {cinemas.length} rạp chiếu phim hiện đại trên toàn quốc
                </Text>

                <div className="cinemas-search">
                    <Input
                        placeholder="Tìm kiếm rạp chiếu theo tên, địa điểm..."
                        prefix={<SearchOutlined />}
                        allowClear
                        value={searchQuery}
                        onChange={handleSearch}
                        size="large"
                    />
                </div>
            </div>

            {loading ? (
                <div className="loading-container">
                    <Spin size="large" />
                </div>
            ) : filteredCinemas.length === 0 ? (
                <Empty description="Không tìm thấy rạp chiếu" />
            ) : (
                <Row gutter={[24, 24]} className="cinemas-grid">
                    {filteredCinemas.map(cinema => (
                        <Col xs={24} md={12} lg={8} key={cinema.id}>
                            <Card
                                hoverable
                                className="cinema-card"
                                cover={
                                    <div className="cinema-cover">
                                        <img
                                            alt={cinema.name}
                                            src={`https://picsum.photos/seed/${cinema.id}/600/300`}
                                        />
                                        {cinema.facilities?.includes('IMAX') && (
                                            <Tag color="gold" className="cinema-badge">
                                                <CheckCircleOutlined /> IMAX
                                            </Tag>
                                        )}
                                    </div>
                                }
                            >
                                <div className="cinema-info">
                                    <Title level={4} className="cinema-name">
                                        {cinema.name}
                                    </Title>

                                    <div className="cinema-details">
                                        <div className="detail-item">
                                            <EnvironmentOutlined />
                                            <Text>{cinema.address}</Text>
                                        </div>
                                        <div className="detail-item">
                                            <Text type="secondary">{cinema.city}</Text>
                                        </div>
                                        {cinema.phone && (
                                            <div className="detail-item">
                                                <PhoneOutlined />
                                                <Text>{cinema.phone}</Text>
                                            </div>
                                        )}
                                    </div>

                                    {cinema.facilities && cinema.facilities.length > 0 && (
                                        <div className="cinema-facilities">
                                            {cinema.facilities.slice(0, 3).map((facility, idx) => (
                                                <Tag key={idx} color="blue">
                                                    {facility}
                                                </Tag>
                                            ))}
                                        </div>
                                    )}

                                    <div className="cinema-screens">
                                        <Text type="secondary">
                                            Rạp chiếu phim hiện đại
                                        </Text>
                                    </div>
                                </div>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}
        </div>
    );
};

export default CinemasPage;
