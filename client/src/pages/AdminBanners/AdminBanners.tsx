import { useEffect, useState } from 'react';
import {
    Table,
    Button,
    Modal,
    Form,
    Input,
    Select,
    Switch,
    message,
    Space,
    Tag,
    Image,
    InputNumber,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, DragOutlined } from '@ant-design/icons';
import { bannersApi, moviesApi, Banner, Movie } from '@routes/services';
import type { ColumnsType } from 'antd/es/table';
import '../../styles/AdminBanners.css';

const { Option } = Select;

const AdminBanners = () => {
    const [banners, setBanners] = useState<Banner[]>([]);
    const [movies, setMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
    const [form] = Form.useForm();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [bannersRes, moviesRes] = await Promise.all([
                bannersApi.getAll(),
                moviesApi.getAll(),
            ]);
            setBanners(bannersRes.data || []);
            setMovies(moviesRes.data || []);
        } catch (error) {
            console.error('Error fetching data:', error);
            message.error('Không thể tải dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingBanner(null);
        form.resetFields();
        form.setFieldsValue({ type: 'movie', status: 'active', order: banners.length + 1 });
        setIsModalOpen(true);
    };

    const handleEdit = (banner: Banner) => {
        setEditingBanner(banner);
        form.setFieldsValue(banner);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: number) => {
        Modal.confirm({
            title: 'Xác nhận xóa',
            content: 'Bạn có chắc chắn muốn xóa banner này?',
            okText: 'Xóa',
            cancelText: 'Hủy',
            okButtonProps: { danger: true },
            onOk: async () => {
                try {
                    await bannersApi.delete(id);
                    message.success('Xóa banner thành công');
                    fetchData();
                } catch (error) {
                    console.error('Error deleting banner:', error);
                    message.error('Không thể xóa banner');
                }
            },
        });
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();

            if (editingBanner) {
                await bannersApi.update(editingBanner.id, values);
                message.success('Cập nhật banner thành công');
            } else {
                await bannersApi.create(values);
                message.success('Thêm banner thành công');
            }

            setIsModalOpen(false);
            fetchData();
        } catch (error) {
            console.error('Error saving banner:', error);
            message.error('Không thể lưu banner');
        }
    };

    const handleStatusToggle = async (id: number, status: 'active' | 'inactive') => {
        try {
            await bannersApi.update(id, { status });
            message.success('Cập nhật trạng thái thành công');
            fetchData();
        } catch (error) {
            console.error('Error updating status:', error);
            message.error('Không thể cập nhật trạng thái');
        }
    };

    const bannerType = Form.useWatch('type', form);

    const columns: ColumnsType<Banner> = [
        {
            title: 'Thứ tự',
            dataIndex: 'order',
            key: 'order',
            width: 80,
            render: (order: number) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <DragOutlined style={{ color: '#666' }} />
                    <span>{order}</span>
                </div>
            ),
        },
        {
            title: 'Preview',
            key: 'preview',
            width: 150,
            render: (_, record) => {
                if (record.type === 'event') {
                    return <Image src={record.image} alt={record.title} width={120} height={60} style={{ objectFit: 'cover', borderRadius: 4 }} />;
                } else {
                    const movie = movies.find(m => m.id === record.movieId);
                    return movie ? (
                        <Image src={movie.banner || movie.poster} alt={movie.title} width={120} height={60} style={{ objectFit: 'cover', borderRadius: 4 }} />
                    ) : null;
                }
            },
        },
        {
            title: 'Loại',
            dataIndex: 'type',
            key: 'type',
            width: 100,
            render: (type: string) => (
                <Tag color={type === 'movie' ? 'blue' : 'purple'}>
                    {type === 'movie' ? 'Phim' : 'Sự kiện'}
                </Tag>
            ),
        },
        {
            title: 'Nội dung',
            key: 'content',
            render: (_, record) => {
                if (record.type === 'event') {
                    return <div><strong>{record.title}</strong></div>;
                } else {
                    const movie = movies.find(m => m.id === record.movieId);
                    return movie ? <div><strong>{movie.title}</strong></div> : <span style={{ color: '#999' }}>Chưa chọn phim</span>;
                }
            },
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            width: 120,
            render: (status: string, record) => (
                <Switch
                    checked={status === 'active'}
                    onChange={(checked) => handleStatusToggle(record.id, checked ? 'active' : 'inactive')}
                    checkedChildren="Hiện"
                    unCheckedChildren="Ẩn"
                />
            ),
        },
        {
            title: 'Thao tác',
            key: 'actions',
            width: 120,
            render: (_, record) => (
                <Space>
                    <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                    />
                    <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDelete(record.id)}
                    />
                </Space>
            ),
        },
    ];

    return (
        <div className="admin-banners-page">
            <div className="page-header">
                <h2>Quản lý Banner Trang chủ</h2>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                    Thêm Banner
                </Button>
            </div>

            <Table
                columns={columns}
                dataSource={banners}
                rowKey="id"
                loading={loading}
                pagination={false}
            />

            <Modal
                title={editingBanner ? 'Chỉnh sửa Banner' : 'Thêm Banner mới'}
                open={isModalOpen}
                onOk={handleSubmit}
                onCancel={() => setIsModalOpen(false)}
                width={600}
                okText="Lưu"
                cancelText="Hủy"
            >
                <Form form={form} layout="vertical">
                    <Form.Item
                        label="Loại Banner"
                        name="type"
                        rules={[{ required: true, message: 'Vui lòng chọn loại banner' }]}
                    >
                        <Select>
                            <Option value="movie">Banner Phim</Option>
                            <Option value="event">Banner Sự kiện</Option>
                        </Select>
                    </Form.Item>

                    {bannerType === 'movie' ? (
                        <Form.Item
                            label="Chọn Phim"
                            name="movieId"
                            rules={[{ required: true, message: 'Vui lòng chọn phim' }]}
                        >
                            <Select
                                showSearch
                                placeholder="Tìm kiếm phim..."
                                optionFilterProp="children"
                                filterOption={(input, option) =>
                                    String(option?.children || '').toLowerCase().includes(input.toLowerCase())
                                }
                            >
                                {movies.map(movie => (
                                    <Option key={movie.id} value={movie.id}>
                                        {movie.title}
                                    </Option>
                                ))}
                            </Select>
                        </Form.Item>
                    ) : (
                        <>
                            <Form.Item
                                label="Tiêu đề"
                                name="title"
                                rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}
                            >
                                <Input placeholder="VD: Liên hoan phim Quốc tế Hà Nội" />
                            </Form.Item>

                            <Form.Item
                                label="URL Hình ảnh"
                                name="image"
                                rules={[{ required: true, message: 'Vui lòng nhập URL hình ảnh' }]}
                            >
                                <Input placeholder="https://..." />
                            </Form.Item>

                            <Form.Item label="Link (tùy chọn)" name="link">
                                <Input placeholder="https://..." />
                            </Form.Item>
                        </>
                    )}

                    <Form.Item
                        label="Thứ tự hiển thị"
                        name="order"
                        rules={[{ required: true, message: 'Vui lòng nhập thứ tự' }]}
                    >
                        <InputNumber min={1} style={{ width: '100%' }} />
                    </Form.Item>

                    <Form.Item label="Trạng thái" name="status" valuePropName="checked">
                        <Switch checkedChildren="Hiện" unCheckedChildren="Ẩn" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default AdminBanners;
