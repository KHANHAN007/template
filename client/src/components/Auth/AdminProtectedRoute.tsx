import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { message } from 'antd';
import { useEffect, useState } from 'react';

interface AdminProtectedRouteProps {
    children: React.ReactNode;
}

const AdminProtectedRoute = ({ children }: AdminProtectedRouteProps) => {
    const { isAuthenticated, user } = useAuthStore();
    const [showMessage, setShowMessage] = useState(false);

    useEffect(() => {
        if (isAuthenticated() && user?.role !== 'admin') {
            if (!showMessage) {
                message.error('Bạn không có quyền truy cập trang này');
                setShowMessage(true);
            }
        }
    }, [isAuthenticated, user, showMessage]);

    // Chưa đăng nhập -> redirect login
    if (!isAuthenticated()) {
        return <Navigate to="/login" replace />;
    }

    // Đã đăng nhập nhưng không phải admin -> redirect home
    if (user?.role !== 'admin') {
        return <Navigate to="/" replace />;
    }

    // Là admin -> cho phép truy cập
    return <>{children}</>;
};

export default AdminProtectedRoute;
