import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@routes/stores';
import { ROUTES } from '@config';

interface PrivateRouteProps {
    children: React.ReactNode;
}

export const PrivateRoute = ({ children }: PrivateRouteProps) => {
    const { token, isAuthenticated, user } = useAuthStore();

    if (!isAuthenticated() || !token) {
        return <Navigate to={ROUTES.LOGIN} replace />;
    }

    // Admin should not access user pages
    if (user?.role === 'admin') {
        return <Navigate to="/admin/dashboard" replace />;
    }

    return <>{children}</>;
};

interface AdminRouteProps {
    children: React.ReactNode;
}

export const AdminRoute = ({ children }: AdminRouteProps) => {
    const { user, isAuthenticated } = useAuthStore();

    if (!isAuthenticated()) {
        return <Navigate to={ROUTES.LOGIN} replace />;
    }

    // Only admin can access
    if (user?.role !== 'admin') {
        return <Navigate to={ROUTES.HOME} replace />;
    }

    return <>{children}</>;
};
