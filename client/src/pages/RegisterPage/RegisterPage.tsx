import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, message, DatePicker, Radio } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import { authApi } from '@routes/services';
import { useAuthStore } from '@routes/stores';
import { ROUTES } from '@config';
import dayjs from 'dayjs';
import '../../styles/RegisterPage.css';

const { Title, Text } = Typography;


interface RegisterFormValues {
    email: string;
    password: string;
    confirmPassword: string;
    fullName: string;
    phone: string;
    dateOfBirth: any;
    gender: 'male' | 'female' | 'other';
}

const RegisterPage = () => {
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

    const handleRegister = async (values: RegisterFormValues) => {
        try {
            setLoading(true);
            const response = await authApi.register({
                email: values.email,
                password: values.password,
                fullName: values.fullName,
                phone: values.phone,
                dateOfBirth: values.dateOfBirth.format('YYYY-MM-DD'),
                gender: values.gender,
                role: 'user',
                membershipLevel: 'bronze',
                points: 0,
                status: 'active',
            });

            const { user, token } = response.data;
            setAuth(user, token);

            message.success('Đăng ký thành công! Chào mừng bạn đến với NCC Cinema');
            navigate(ROUTES.HOME);
        } catch (error: any) {
            console.error('Register error:', error);
            message.error(error.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">
            <div className="register-container">
                <Card className="register-card">
                    <div className="register-header">
                        <Title level={2}>Đăng ký tài khoản</Title>
                        <Text type="secondary">Tạo tài khoản mới để bắt đầu đặt vé</Text>
                    </div>

                    <Form
                        form={form}
                        name="register"
                        onFinish={handleRegister}
                        layout="vertical"
                        size="large"
                        scrollToFirstError
                    >
                        <Form.Item
                            name="fullName"
                            label="Họ và tên"
                            rules={[
                                { required: true, message: 'Vui lòng nhập họ tên!' },
                                { min: 2, message: 'Họ tên phải có ít nhất 2 ký tự!' },
                            ]}
                        >
                            <Input
                                prefix={<UserOutlined />}
                                placeholder="Nguyễn Văn A"
                            />
                        </Form.Item>

                        <Form.Item
                            name="email"
                            label="Email"
                            rules={[
                                { required: true, message: 'Vui lòng nhập email!' },
                                { type: 'email', message: 'Email không hợp lệ!' },
                            ]}
                        >
                            <Input
                                prefix={<MailOutlined />}
                                placeholder="email@example.com"
                            />
                        </Form.Item>

                        <Form.Item
                            name="phone"
                            label="Số điện thoại"
                            rules={[
                                { required: true, message: 'Vui lòng nhập số điện thoại!' },
                                { pattern: /^[0-9]{10}$/, message: 'Số điện thoại không hợp lệ!' },
                            ]}
                        >
                            <Input
                                prefix={<PhoneOutlined />}
                                placeholder="0987654321"
                            />
                        </Form.Item>

                        <Form.Item
                            name="password"
                            label="Mật khẩu"
                            rules={[
                                { required: true, message: 'Vui lòng nhập mật khẩu!' },
                                { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự!' },
                            ]}
                            hasFeedback
                        >
                            <Input.Password
                                prefix={<LockOutlined />}
                                placeholder="Mật khẩu"
                            />
                        </Form.Item>

                        <Form.Item
                            name="confirmPassword"
                            label="Xác nhận mật khẩu"
                            dependencies={['password']}
                            hasFeedback
                            rules={[
                                { required: true, message: 'Vui lòng xác nhận mật khẩu!' },
                                ({ getFieldValue }) => ({
                                    validator(_, value) {
                                        if (!value || getFieldValue('password') === value) {
                                            return Promise.resolve();
                                        }
                                        return Promise.reject(new Error('Mật khẩu không khớp!'));
                                    },
                                }),
                            ]}
                        >
                            <Input.Password
                                prefix={<LockOutlined />}
                                placeholder="Xác nhận mật khẩu"
                            />
                        </Form.Item>

                        <Form.Item
                            name="dateOfBirth"
                            label="Ngày sinh"
                            rules={[{ required: true, message: 'Vui lòng chọn ngày sinh!' }]}
                        >
                            <DatePicker
                                style={{ width: '100%' }}
                                placeholder="Chọn ngày sinh"
                                format="DD/MM/YYYY"
                                disabledDate={(current) => current && current > dayjs().endOf('day')}
                            />
                        </Form.Item>

                        <Form.Item
                            name="gender"
                            label="Giới tính"
                            rules={[{ required: true, message: 'Vui lòng chọn giới tính!' }]}
                        >
                            <Radio.Group>
                                <Radio value="male">Nam</Radio>
                                <Radio value="female">Nữ</Radio>
                                <Radio value="other">Khác</Radio>
                            </Radio.Group>
                        </Form.Item>

                        <Form.Item>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={loading}
                                block
                            >
                                Đăng ký
                            </Button>
                        </Form.Item>

                        <div className="login-link">
                            <Text>Đã có tài khoản? </Text>
                            <Link to={ROUTES.LOGIN}>Đăng nhập ngay</Link>
                        </div>
                    </Form>
                </Card>
            </div>
        </div>
    );
};

export default RegisterPage;
