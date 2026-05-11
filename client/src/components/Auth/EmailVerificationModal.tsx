import { useState } from 'react';
import {
    Modal,
    Form,
    Input,
    Button,
    Typography,
    Space,
    message,
    Alert
} from 'antd';
import { MailOutlined } from '@ant-design/icons';
import { authApi } from '@routes/services';

const { Text } = Typography;

interface EmailVerificationModalProps {
    visible: boolean;
    email: string;
    onClose: () => void;
    onVerified: () => void;
}

export const EmailVerificationModal = ({
    visible,
    email,
    onClose,
    onVerified
}: EmailVerificationModalProps) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);

    const handleVerify = async (values: { otp: string }) => {
        try {
            setLoading(true);
            await authApi.verifyEmail({ email, otp: values.otp });
            message.success('Xác thực email thành công!');
            onVerified();
        } catch (error) {
            message.error('Mã OTP không đúng hoặc đã hết hạn');
        } finally {
            setLoading(false);
        }
    };

    const handleResendOTP = async () => {
        try {
            setResending(true);
            await authApi.resendOTP({ email });
            message.success('Đã gửi lại mã OTP');
        } catch (error) {
            message.error('Không thể gửi lại mã OTP');
        } finally {
            setResending(false);
        }
    };

    return (
        <Modal
            open={visible}
            onCancel={onClose}
            footer={null}
            title="Xác thực Email"
            centered
        >
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <Alert
                    message="Kiểm tra email của bạn"
                    description={`Chúng tôi đã gửi mã xác thực đến ${email}. Vui lòng nhập mã để hoàn tất đăng ký.`}
                    type="info"
                    icon={<MailOutlined />}
                    showIcon
                />

                <Form form={form} layout="vertical" onFinish={handleVerify}>
                    <Form.Item
                        name="otp"
                        label="Mã OTP"
                        rules={[
                            { required: true, message: 'Vui lòng nhập mã OTP' },
                            { len: 6, message: 'Mã OTP phải có 6 ký tự' }
                        ]}
                    >
                        <Input.OTP length={6} size="large" />
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" block loading={loading}>
                            Xác thực
                        </Button>
                    </Form.Item>

                    <div style={{ textAlign: 'center' }}>
                        <Text type="secondary">Không nhận được mã? </Text>
                        <Button
                            type="link"
                            onClick={handleResendOTP}
                            loading={resending}
                            style={{ padding: 0 }}
                        >
                            Gửi lại
                        </Button>
                    </div>
                </Form>
            </Space>
        </Modal>
    );
};
