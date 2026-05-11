import { useState } from 'react';
import { Modal, Rate, Input, Button, message, Form, Typography } from 'antd';
import { StarOutlined } from '@ant-design/icons';
import { ratingsApi } from '@routes/services';
import type { Movie, Rating } from '@/types';
import './MovieRating.css';

const { TextArea } = Input;
const { Text } = Typography;

interface MovieRatingModalProps {
    movie: Movie;
    visible: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export const MovieRatingModal = ({
    movie,
    visible,
    onClose,
    onSuccess,
}: MovieRatingModalProps) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (values: { rating: number; comment: string }) => {
        try {
            setLoading(true);

            // In real app: Call API to save rating
            await ratingsApi.create({
                movieId: movie.id,
                userName: 'Người dùng', // Get from auth store
                rating: values.rating,
                comment: values.comment,
                createdAt: new Date().toISOString(),
            });

            // Mock delay
            await new Promise((resolve) => setTimeout(resolve, 500));

            message.success('Đánh giá của bạn đã được gửi!');
            form.resetFields();
            onSuccess();
            onClose();
        } catch (error) {
            message.error('Không thể gửi đánh giá. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            open={visible}
            onCancel={onClose}
            title={
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <StarOutlined style={{ color: '#fadb14' }} />
                    <span>Đánh giá phim</span>
                </div>
            }
            footer={null}
            width={600}
            className="movie-rating-modal"
        >
            <div className="movie-info">
                <Text strong style={{ fontSize: 16 }}>
                    {movie.title}
                </Text>
            </div>

            <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                initialValues={{ rating: 5 }}
            >
                <Form.Item
                    name="rating"
                    label="Đánh giá của bạn"
                    rules={[{ required: true, message: 'Vui lòng chọn số sao' }]}
                >
                    <Rate
                        style={{ fontSize: 32 }}
                        character={<StarOutlined />}
                    />
                </Form.Item>

                <Form.Item
                    name="comment"
                    label="Nhận xét"
                    rules={[
                        { required: true, message: 'Vui lòng nhập nhận xét' },
                        { min: 10, message: 'Nhận xét phải có ít nhất 10 ký tự' },
                    ]}
                >
                    <TextArea
                        rows={4}
                        placeholder="Chia sẻ cảm nhận của bạn về bộ phim..."
                        showCount
                        maxLength={500}
                    />
                </Form.Item>

                <Form.Item>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <Button onClick={onClose}>Hủy</Button>
                        <Button type="primary" htmlType="submit" loading={loading}>
                            Gửi đánh giá
                        </Button>
                    </div>
                </Form.Item>
            </Form>
        </Modal>
    );
};

interface MovieRatingsListProps {
    movieId: number;
    ratings: Rating[];
    loading?: boolean;
}

export const MovieRatingsList = ({
    ratings,
    loading = false,
}: MovieRatingsListProps) => {
    if (loading) {
        return <div className="ratings-loading">Đang tải đánh giá...</div>;
    }

    if (ratings.length === 0) {
        return (
            <div className="no-ratings">
                <Text type="secondary">Chưa có đánh giá nào cho phim này</Text>
            </div>
        );
    }

    const averageRating =
        ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

    return (
        <div className="movie-ratings-list">
            <div className="ratings-summary">
                <div className="average-rating">
                    <span className="rating-number">{averageRating.toFixed(1)}</span>
                    <Rate disabled value={averageRating} allowHalf />
                    <Text type="secondary">({ratings.length} đánh giá)</Text>
                </div>
            </div>

            <div className="ratings-items">
                {ratings.map((rating) => (
                    <div key={rating.id} className="rating-item">
                        <div className="rating-header">
                            <div>
                                <Text strong>{rating.userName}</Text>
                                <Rate disabled value={rating.rating} style={{ fontSize: 14, marginLeft: 12 }} />
                            </div>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                                {new Date(rating.createdAt).toLocaleDateString('vi-VN')}
                            </Text>
                        </div>
                        <div className="rating-comment">
                            <Text>{rating.comment}</Text>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MovieRatingModal;
