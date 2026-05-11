import { Layout, Menu, Avatar, Dropdown } from 'antd';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
    DashboardOutlined,
    VideoCameraOutlined,
    ShopOutlined,
    ClockCircleOutlined,
    BarChartOutlined,
    LogoutOutlined,
    UserOutlined,
    PictureOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../../store/authStore';
import '../../styles/AdminLayout.css';

const { Header, Sider, Content } = Layout;

const AdminLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();

    const menuItems = [
        {
            key: '/admin/dashboard',
            icon: <DashboardOutlined />,
            label: <Link to="/admin/dashboard">Dashboard</Link>,
        },
        {
            key: '/admin/banners',
            icon: <PictureOutlined />,
            label: <Link to="/admin/banners">Quản lý Banner</Link>,
        },
        {
            key: '/admin/movies',
            icon: <VideoCameraOutlined />,
            label: <Link to="/admin/movies">Quản lý Phim</Link>,
        },
        {
            key: '/admin/theaters',
            icon: <ShopOutlined />,
            label: <Link to="/admin/theaters">Quản lý Rạp</Link>,
        },
        {
            key: '/admin/showtimes',
            icon: <ClockCircleOutlined />,
            label: <Link to="/admin/showtimes">Quản lý Suất Chiếu</Link>,
        },
        {
            key: '/admin/reports',
            icon: <BarChartOutlined />,
            label: <Link to="/admin/reports">Báo Cáo</Link>,
        },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const userMenuItems = [
        {
            key: 'admin-info',
            label: (
                <div>
                    <div style={{ fontWeight: 'bold' }}>{user?.fullName}</div>
                    <div style={{ fontSize: '12px', color: '#888' }}>Quản trị viên</div>
                </div>
            ),
            disabled: true,
        },
        {
            type: 'divider' as const,
        },
        {
            key: 'logout',
            label: 'Đăng xuất',
            icon: <LogoutOutlined />,
            onClick: handleLogout,
        },
    ];

    return (
        <Layout className="admin-layout">
            <Sider
                breakpoint="lg"
                collapsedWidth="0"
                className="admin-sider"
                width={250}
            >
                <div className="admin-logo">
                    <VideoCameraOutlined style={{ fontSize: 32, color: '#fff' }} />
                    <h2>Cinema Admin</h2>
                </div>
                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                />
            </Sider>
            <Layout>
                <Header className="admin-header">
                    <div className="admin-header-content">
                        <h3 className="admin-page-title">
                            {menuItems.find(item => item.key === location.pathname)?.label || 'Admin Panel'}
                        </h3>
                        <div className="admin-header-right">
                            <span className="admin-username">{user?.fullName}</span>
                            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
                                <Avatar
                                    size="large"
                                    icon={<UserOutlined />}
                                    style={{ cursor: 'pointer', backgroundColor: '#1890ff' }}
                                />
                            </Dropdown>
                        </div>
                    </div>
                </Header>
                <Content className="admin-content">
                    <div className="admin-content-wrapper">
                        <Outlet />
                    </div>
                </Content>
            </Layout>
        </Layout>
    );
};

export default AdminLayout;
