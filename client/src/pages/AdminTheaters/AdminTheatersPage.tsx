import { useEffect, useState } from 'react';
import {
    Table,
    Button,
    Space,
    Modal,
    Form,
    Input,
    message,
    Tag,
    Popconfirm,
    Select,
} from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
} from '@ant-design/icons';
import { theatersApi } from '@routes/services';
import type { Theater } from '@/types';
import '../../styles/AdminTheaters.css';

const { TextArea } = Input;
const { Option } = Select;

const AdminTheatersPage = () => {
    const [theaters, setTheaters] = useState<Theater[]>([]);
    const [loading, setLoading] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingTheater, setEditingTheater] = useState<Theater | null>(null);
    const [form] = Form.useForm();

    useEffect(() => {
        fetchTheaters();
    }, []);

    const fetchTheaters = async () => {
        try {
            setLoading(true);
            const response = await theatersApi.getAll();
            setTheaters(response.data || []);
        } catch (error) {
            message.error('Không thể tải danh sách rạp');
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingTheater(null);
        form.resetFields();
        setModalVisible(true);
    };

    const handleEdit = (theater: Theater) => {
        setEditingTheater(theater);
        form.setFieldsValue(theater);
        setModalVisible(true);
    };

    const handleDelete = async (id: number) => {
        try {
            await theatersApi.delete(id);
            message.success('Xóa rạp thành công');
            fetchTheaters();
        } catch (error) {
            message.error('Không thể xóa rạp');
        }
    };

    const handleSubmit = async (values: any) => {
        try {
            const theaterData = {
                ...values,
                facilities: values.facilities || [],
                coordinates: values.coordinates || { lat: 0, lng: 0 },
            };

            if (editingTheater) {
                await theatersApi.update(editingTheater.id, theaterData);
                message.success('Cập nhật rạp thành công');
            } else {
                await theatersApi.create(theaterData);
                message.success('Thêm rạp thành công');
            }

            setModalVisible(false);
            fetchTheaters();
        } catch (error) {
            message.error('Có lỗi xảy ra');
        }
    };

    const columns = [
        {
            title: 'Tên rạp',
            dataIndex: 'name',
            key: 'name',
            width: 200,
        },
        {
            title: 'Địa chỉ',
            dataIndex: 'address',
            key: 'address',
            width: 300,
        },
        {
            title: 'Thành phố',
            dataIndex: 'city',
            key: 'city',
            width: 120,
        },
        {
            title: 'Điện thoại',
            dataIndex: 'phone',
            key: 'phone',
            width: 120,
        },
        {
            title: 'Tiện ích',
            dataIndex: 'facilities',
            key: 'facilities',
            render: (facilities: string[]) => (
                <>
                    {facilities?.map((facility, idx) => (
                        <Tag key={idx} color="blue">{facility}</Tag>
                    ))}
                </>
            ),
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            width: 100,
            render: (status: string) => (
                <Tag color={status === 'active' ? 'green' : 'red'}>
                    {status === 'active' ? 'Hoạt động' : 'Ngừng'}
                </Tag>
            ),
        },
        {
            title: 'Hành động',
            key: 'action',
            width: 150,
            fixed: 'right' as const,
            render: (_: any, record: Theater) => (
                <Space>
                    <Button
                        type="primary"
                        icon={<EditOutlined />}
                        size="small"
                        onClick={() => handleEdit(record)}
                    >
                        Sửa
                    </Button>
                    <Popconfirm
                        title="Bạn có chắc muốn xóa rạp này?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                    >
                        <Button danger icon={<DeleteOutlined />} size="small">
                            Xóa
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div className="admin-theaters-page">
            <div className="page-header">
                <h2>Quản lý Rạp Chiếu</h2>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={handleAdd}
                    size="large"
                >
                    Thêm rạp mới
                </Button>
            </div>

            <Table
                columns={columns}
                dataSource={theaters}
                rowKey="id"
                loading={loading}
                scroll={{ x: 1200 }}
                pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showTotal: (total) => `Tổng ${total} rạp`,
                }}
            />

            <Modal
                title={editingTheater ? 'Sửa rạp' : 'Thêm rạp mới'}
                open={modalVisible}
                onCancel={() => setModalVisible(false)}
                footer={null}
                width={700}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                >
                    <Form.Item
                        name="name"
                        label="Tên rạp"
                        rules={[{ required: true, message: 'Vui lòng nhập tên rạp' }]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        name="address"
                        label="Địa chỉ"
                        rules={[{ required: true }]}
                    >
                        <TextArea rows={2} />
                    </Form.Item>

                    <Form.Item
                        name="city"
                        label="Thành phố"
                        rules={[{ required: true }]}
                    >
                        <Select>
                            <Option value="Hà Nội">Hà Nội</Option>
                            <Option value="Hồ Chí Minh">Hồ Chí Minh</Option>
                            <Option value="Đà Nẵng">Đà Nẵng</Option>
                            <Option value="Hải Phòng">Hải Phòng</Option>
                            <Option value="Cần Thơ">Cần Thơ</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="phone"
                        label="Số điện thoại"
                        rules={[{ required: true }]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        name="facilities"
                        label="Tiện ích"
                    >
                        <Select mode="tags" placeholder="Nhập tiện ích">
                            <Option value="IMAX">IMAX</Option>
                            <Option value="4DX">4DX</Option>
                            <Option value="Dolby Atmos">Dolby Atmos</Option>
                            <Option value="Parking">Bãi đỗ xe</Option>
                            <Option value="Food Court">Khu ăn uống</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="status"
                        label="Trạng thái"
                        initialValue="active"
                        rules={[{ required: true }]}
                    >
                        <Select>
                            <Option value="active">Hoạt động</Option>
                            <Option value="inactive">Ngừng hoạt động</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item>
                        <Space>
                            <Button type="primary" htmlType="submit">
                                {editingTheater ? 'Cập nhật' : 'Thêm mới'}
                            </Button>
                            <Button onClick={() => setModalVisible(false)}>
                                Hủy
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default AdminTheatersPage;
