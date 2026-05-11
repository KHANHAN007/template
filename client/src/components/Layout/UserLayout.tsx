import { Layout } from 'antd';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore } from '@routes/stores';
import Header from './Header';
import Footer from './Footer';
import '../../styles/UserLayout.css';

const { Content } = Layout;

const UserLayout = () => {
    const { user, isAuthenticated } = useAuthStore();

    // Nếu đã đăng nhập và là admin → redirect về admin dashboard
    if (isAuthenticated() && user?.role === 'admin') {
        return <Navigate to="/admin/dashboard" replace />;
    }

    return (
        <Layout className="user-layout">
            <Header />
            <Content className="user-content">
                <Outlet />
            </Content>
            <Footer />
        </Layout>
    );
};

export default UserLayout;
