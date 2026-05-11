import { useEffect, useState } from 'react';
import { Card, Descriptions, Button, Avatar, Tag, Tabs, Table, Typography, message, Space } from 'antd';
import { UserOutlined, EditOutlined, LogoutOutlined, TrophyOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@routes/stores';
import { bookingsApi } from '@routes/services';
import { formatCurrency, formatDateTime } from '@utils';
import { ROUTES } from '@config';
import type { Booking } from '@/types';
import '../../styles/ProfilePage.css';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const ProfilePage = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!user) {
            navigate(ROUTES.LOGIN);
            return;
        }
        fetchBookings();
    }, [user]);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            if (user?.id) {
                const response = await bookingsApi.getByUser(user.id);
                setBookings(response.data || []);
            }
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        message.success('Đăng xuất thành công');
        navigate(ROUTES.HOME);
    };

    if (!user) {
        return null;
    }

    const membershipColors = {
        bronze: 'default',
        silver: 'blue',
        gold: 'gold',
        platinum: 'purple',
    };

    const bookingColumns = [
        {
            title: 'Mã đặt vé',
            dataIndex: 'bookingCode',
            key: 'bookingCode',
            render: (code: string) => <Text strong>{code}</Text>,
        },
        {
            title: 'Ngày đặt',
            dataIndex: 'bookingDate',
            key: 'bookingDate',
            render: (date: string) => formatDateTime(date),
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
            render: (price: number) => (
                <Text strong style={{ color: '#e50914' }}>
                    {formatCurrency(price)}
                </Text>
            ),
        },
        {
            title: 'Trạng thái',
            dataIndex: 'bookingStatus',
            key: 'bookingStatus',
            render: (status: string) => {
                const statusConfig: Record<string, { color: string; text: string }> = {
                    pending: { color: 'warning', text: 'Chờ thanh toán' },
                    confirmed: { color: 'success', text: 'Đã xác nhận' },
                    cancelled: { color: 'error', text: 'Đã hủy' },
                    expired: { color: 'default', text: 'Hết hạn' },
                };
                const config = statusConfig[status] || { color: 'default', text: status };
                return <Tag color={config.color}>{config.text}</Tag>;
            },
        },
    ];

    return (
        <div className="profile-page">
            <div className="profile-container">
                <Card className="profile-header-card">
                    <div className="profile-header">
                        <Avatar size={100} icon={<UserOutlined />} src={user.avatar} />
                        <div className="profile-info">
                            <Title level={2}>{user.fullName}</Title>
                            <Space direction="vertical" size="small">
                                <Text type="secondary">{user.email}</Text>
                                <Text type="secondary">{user.phone}</Text>
                                <Space>
                                    <Tag color={membershipColors[user.membershipLevel]}>
                                        <TrophyOutlined /> {user.membershipLevel.toUpperCase()}
                                    </Tag>
                                    <Tag color="gold">
                                        <TrophyOutlined /> {user.points} điểm
                                    </Tag>
                                </Space>
                            </Space>
                        </div>
                        <div className="profile-actions">
                            <Button icon={<EditOutlined />} onClick={() => navigate(ROUTES.PROFILE_EDIT)}>
                                Chỉnh sửa
                            </Button>
                            <Button icon={<LogoutOutlined />} danger onClick={handleLogout}>
                                Đăng xuất
                            </Button>
                        </div>
                    </div>
                </Card>

                <Card>
                    <Tabs defaultActiveKey="info">
                        <TabPane tab="Thông tin cá nhân" key="info">
                            <Descriptions bordered column={2}>
                                <Descriptions.Item label="Họ và tên" span={2}>
                                    {user.fullName}
                                </Descriptions.Item>
                                <Descriptions.Item label="Email">
                                    {user.email}
                                </Descriptions.Item>
                                <Descriptions.Item label="Số điện thoại">
                                    {user.phone}
                                </Descriptions.Item>
                                <Descriptions.Item label="Ngày sinh">
                                    {user.dateOfBirth}
                                </Descriptions.Item>
                                <Descriptions.Item label="Giới tính">
                                    {user.gender === 'male' ? 'Nam' : user.gender === 'female' ? 'Nữ' : 'Khác'}
                                </Descriptions.Item>
                                <Descriptions.Item label="Hạng thành viên">
                                    <Tag color={membershipColors[user.membershipLevel]}>
                                        {user.membershipLevel.toUpperCase()}
                                    </Tag>
                                </Descriptions.Item>
                                <Descriptions.Item label="Điểm tích lũy">
                                    {user.points} điểm
                                </Descriptions.Item>
                                <Descriptions.Item label="Ngày đăng ký" span={2}>
                                    {formatDateTime(user.createdAt)}
                                </Descriptions.Item>
                            </Descriptions>
                        </TabPane>

                        <TabPane tab="Lịch sử đặt vé" key="bookings">
                            <Table
                                columns={bookingColumns}
                                dataSource={bookings}
                                rowKey="id"
                                loading={loading}
                                pagination={{ pageSize: 10 }}
                            />
                        </TabPane>
                    </Tabs>
                </Card>
            </div>
        </div>
    );
};

export default ProfilePage;
