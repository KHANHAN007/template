import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, message, Checkbox } from 'antd';
import { LockOutlined, MailOutlined } from '@ant-design/icons';
import { authApi } from '@routes/services';
import { useAuthStore } from '@routes/stores';
import { ROUTES } from '@config';
import '../../styles/LoginPage.css';

const { Title, Text } = Typography;

interface LoginFormValues {
    email: string;
    password: string;
    remember?: boolean;
}

const LoginPage = () => {
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const { setAuth, isAuthenticated, user } = useAuthStore();

    // Redirect if already logged in
    useEffect(() => {
        if (isAuthenticated()) {
            if (user?.role === 'admin') {
                navigate('/admin/dashboard', { replace: true });
            } else {
                navigate('/', { replace: true });
            }
        }
    }, [isAuthenticated, user, navigate]);

    const handleLogin = async (values: LoginFormValues) => {
        try {
            setLoading(true);
            const response = await authApi.login({
                email: values.email,
                password: values.password,
            });

            const { user, token } = response.data;
            setAuth(user, token);

            message.success('Đăng nhập thành công!');

            // Redirect based on role
            if (user.role === 'admin') {
                navigate(ROUTES.ADMIN_DASHBOARD);
            } else {
                navigate(ROUTES.HOME);
            }
        } catch (error: any) {
            console.error('Login error:', error);
            message.error(error.response?.data?.message || 'Email hoặc mật khẩu không đúng');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-container">
                <Card className="login-card">
                    <div className="login-header">
                        <Title level={2}>Đăng nhập</Title>
                        <Text type="secondary">Chào mừng bạn quay trở lại!</Text>
                    </div>

                    <Form
                        form={form}
                        name="login"
                        onFinish={handleLogin}
                        layout="vertical"
                        size="large"
                    >
                        <Form.Item
                            name="email"
                            rules={[
                                { required: true, message: 'Vui lòng nhập email!' },
                                { type: 'email', message: 'Email không hợp lệ!' },
                            ]}
                        >
                            <Input
                                prefix={<MailOutlined />}
                                placeholder="Email"
                            />
                        </Form.Item>

                        <Form.Item
                            name="password"
                            rules={[
                                { required: true, message: 'Vui lòng nhập mật khẩu!' },
                                { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự!' },
                            ]}
                        >
                            <Input.Password
                                prefix={<LockOutlined />}
                                placeholder="Mật khẩu"
                            />
                        </Form.Item>

                        <Form.Item>
                            <div className="login-options">
                                <Form.Item name="remember" valuePropName="checked" noStyle>
                                    <Checkbox>Ghi nhớ đăng nhập</Checkbox>
                                </Form.Item>
                                <Link to={ROUTES.FORGOT_PASSWORD} className="forgot-password">
                                    Quên mật khẩu?
                                </Link>
                            </div>
                        </Form.Item>

                        <Form.Item>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={loading}
                                block
                            >
                                Đăng nhập
                            </Button>
                        </Form.Item>

                        <div className="register-link">
                            <Text>Chưa có tài khoản? </Text>
                            <Link to={ROUTES.REGISTER}>Đăng ký ngay</Link>
                        </div>
                    </Form>

                    <div className="demo-accounts">
                        <Text type="secondary">Demo accounts:</Text>
                        <div className="demo-list">
                            <Text>Admin: admin@cinema.com / admin123</Text>
                            <Text>User: user@example.com / user123</Text>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default LoginPage;
