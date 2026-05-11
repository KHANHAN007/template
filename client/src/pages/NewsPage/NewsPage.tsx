import { useEffect, useState } from 'react';
import { Row, Col, Typography, Card, Tag, Spin, Empty } from 'antd';
import { CalendarOutlined, EyeOutlined } from '@ant-design/icons';
import { newsApi } from '@routes/services';
import { formatDate } from '@utils';
import type { News } from '@/types';
import '../../styles/NewsPage.css';

const { Title, Text, Paragraph } = Typography;

const NewsPage = () => {
    const [news, setNews] = useState<News[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNews();
    }, []);

    const fetchNews = async () => {
        try {
            setLoading(true);
            const response = await newsApi.getAll();
            setNews(response.data || []);
        } catch (error) {
            console.error('Error fetching news:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="news-page">
            <div className="news-header">
                <Title level={2}>Tin Tức Điện Ảnh</Title>
                <Text className="news-subtitle">
                    Cập nhật tin tức mới nhất về phim ảnh và điện ảnh
                </Text>
            </div>

            {loading ? (
                <div className="loading-container">
                    <Spin size="large" />
                </div>
            ) : news.length === 0 ? (
                <Empty description="Chưa có tin tức" />
            ) : (
                <Row gutter={[24, 24]} className="news-grid">
                    {news.map(item => (
                        <Col xs={24} md={12} lg={8} key={item.id}>
                            <Card
                                hoverable
                                className="news-card"
                                cover={
                                    <div className="news-cover">
                                        <img
                                            alt={item.title}
                                            src={item.image || `https://picsum.photos/seed/${item.id}/600/400`}
                                        />
                                        <Tag color="red" className="news-category">
                                            {item.category}
                                        </Tag>
                                    </div>
                                }
                            >
                                <div className="news-content">
                                    <Title level={4} className="news-title" ellipsis={{ rows: 2 }}>
                                        {item.title}
                                    </Title>

                                    <Paragraph className="news-excerpt" ellipsis={{ rows: 3 }}>
                                        {item.content?.substring(0, 150)}...
                                    </Paragraph>

                                    <div className="news-meta">
                                        <span className="meta-item">
                                            <CalendarOutlined />
                                            {formatDate(item.publishDate)}
                                        </span>
                                        {item.views && (
                                            <span className="meta-item">
                                                <EyeOutlined />
                                                {item.views.toLocaleString()} lượt xem
                                            </span>
                                        )}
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

export default NewsPage;
