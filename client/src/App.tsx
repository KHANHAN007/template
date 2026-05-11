import { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider, theme, Spin } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { QueryClient, QueryClientProvider } from 'react-query';
import UserLayout from './components/Layout/UserLayout';
import AdminLayout from './components/Layout/AdminLayout';
import {
  HomePage,
  MoviesPage,
  CinemasPage,
  NewsPage,
  MovieDetailPage,
  BookingPage,
  PaymentPage,
  PaymentSuccessPage,
  LoginPage,
  RegisterPage,
  ProfilePage,
  AdminDashboard,
  AdminMoviesPage,
  AdminTheatersPage,
  AdminShowtimesPage,
  AdminReportsPage
} from '@routes';
import { PrivateRoute } from './components/Auth/ProtectedRoute';
import { AdminRoute } from './components/Auth/ProtectedRoute';
import { THEME_CONFIG } from '@config';
import './styles/App.css';
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

// Loading component
const PageLoader = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '400px'
  }}>
    <Spin size="large" />
  </div>
);

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        locale={viVN}
        theme={{
          algorithm: theme.darkAlgorithm,
          token: {
            colorPrimary: THEME_CONFIG.PRIMARY_COLOR,
            colorSuccess: THEME_CONFIG.SUCCESS_COLOR,
            colorWarning: THEME_CONFIG.WARNING_COLOR,
            colorError: THEME_CONFIG.ERROR_COLOR,
            colorInfo: THEME_CONFIG.INFO_COLOR,
            borderRadius: 8,
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          },
        }}
      >
        <Router>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* User Routes */}
              <Route path="/" element={<UserLayout />}>
                <Route index element={<HomePage />} />
                <Route path="movies" element={<MoviesPage />} />
                <Route path="movies/:id" element={<MovieDetailPage />} />
                <Route path="cinemas" element={<CinemasPage />} />
                <Route path="news" element={<NewsPage />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="register" element={<RegisterPage />} />
                <Route
                  path="booking/:showtimeId"
                  element={
                    <PrivateRoute>
                      <BookingPage />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="payment"
                  element={
                    <PrivateRoute>
                      <PaymentPage />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="payment/success"
                  element={
                    <PrivateRoute>
                      <PaymentSuccessPage />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="profile"
                  element={
                    <PrivateRoute>
                      <ProfilePage />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="my-bookings"
                  element={
                    <PrivateRoute>
                      <ProfilePage />
                    </PrivateRoute>
                  }
                />
              </Route>

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminLayout />
                  </AdminRoute>
                }
              >
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="movies" element={<AdminMoviesPage />} />
                <Route path="theaters" element={<AdminTheatersPage />} />
                <Route path="showtimes" element={<AdminShowtimesPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
              </Route>
            </Routes>
          </Suspense>
        </Router>
      </ConfigProvider>
    </QueryClientProvider>
  );
}

export default App;
