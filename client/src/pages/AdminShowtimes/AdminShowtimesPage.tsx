import { useEffect, useState } from 'react';
import {
    Table,
    Button,
    Space,
    Modal,
    Form,
    Select,
    DatePicker,
    TimePicker,
    message,
    Tag,
    Popconfirm,
    InputNumber,
} from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
} from '@ant-design/icons';
import { showtimesApi, moviesApi, theatersApi, screensApi } from '@routes/services';
import type { Showtime, Movie, Theater, Screen } from '@/types';
import dayjs from 'dayjs';
import '../../styles/AdminShowtimes.css';

const { Option } = Select;

const AdminShowtimesPage = () => {
    const [showtimes, setShowtimes] = useState<Showtime[]>([]);
    const [movies, setMovies] = useState<Movie[]>([]);
    const [theaters, setTheaters] = useState<Theater[]>([]);
    const [screens, setScreens] = useState<Screen[]>([]);
    const [loading, setLoading] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingShowtime, setEditingShowtime] = useState<Showtime | null>(null);
    const [form] = Form.useForm();
    const [selectedTheater, setSelectedTheater] = useState<number | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (selectedTheater) {
            fetchScreens(selectedTheater);
        }
    }, [selectedTheater]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [showtimesRes, moviesRes, theatersRes] = await Promise.all([
                showtimesApi.getAll(),
                moviesApi.getAll(),
                theatersApi.getAll(),
            ]);
            setShowtimes(showtimesRes.data || []);
            setMovies(moviesRes.data || []);
            setTheaters(theatersRes.data || []);
        } catch (error) {
            message.error('Không thể tải dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    const fetchScreens = async (theaterId: number) => {
        try {
            const response = await screensApi.getByTheater(theaterId);
            setScreens(response.data || []);
        } catch (error) {
            message.error('Không thể tải phòng chiếu');
        }
    };

    const handleAdd = () => {
        setEditingShowtime(null);
        form.resetFields();
        setModalVisible(true);
    };

    const handleEdit = (showtime: Showtime) => {
        setEditingShowtime(showtime);
        setSelectedTheater(showtime.theaterId);
        form.setFieldsValue({
            ...showtime,
            date: dayjs(showtime.date),
            time: dayjs(showtime.time, 'HH:mm'),
        });
        setModalVisible(true);
    };

    const handleDelete = async (id: number) => {
        try {
            await showtimesApi.delete(id);
            message.success('Xóa lịch chiếu thành công');
            fetchData();
        } catch (error) {
            message.error('Không thể xóa lịch chiếu');
        }
    };

    const handleSubmit = async (values: any) => {
        try {
            const showtimeData = {
                ...values,
                date: values.date.format('YYYY-MM-DD'),
                time: values.time.format('HH:mm'),
            };

            if (editingShowtime) {
                await showtimesApi.update(editingShowtime.id, showtimeData);
                message.success('Cập nhật lịch chiếu thành công');
            } else {
                await showtimesApi.create(showtimeData);
                message.success('Thêm lịch chiếu thành công');
            }

            setModalVisible(false);
            fetchData();
        } catch (error) {
            message.error('Có lỗi xảy ra');
        }
    };

    const getMovieName = (movieId: number) => {
        const movie = movies.find(m => m.id === movieId);
        return movie?.title || '-';
    };

    const getTheaterName = (theaterId: number) => {
        const theater = theaters.find(t => t.id === theaterId);
        return theater?.name || '-';
    };

    const columns = [
        {
            title: 'Phim',
            dataIndex: 'movieId',
            key: 'movieId',
            width: 200,
            render: (movieId: number) => getMovieName(movieId),
        },
        {
            title: 'Rạp',
            dataIndex: 'theaterId',
            key: 'theaterId',
            width: 150,
            render: (theaterId: number) => getTheaterName(theaterId),
        },
        {
            title: 'Ngày chiếu',
            dataIndex: 'date',
            key: 'date',
            width: 120,
            render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
        },
        {
            title: 'Giờ chiếu',
            dataIndex: 'time',
            key: 'time',
            width: 100,
        },
        {
            title: 'Định dạng',
            dataIndex: 'format',
            key: 'format',
            width: 100,
            render: (format: string) => <Tag color="blue">{format}</Tag>,
        },
        {
            title: 'Ghế',
            key: 'seats',
            width: 150,
            render: (_: any, record: Showtime) => (
                <span>
                    {record.availableSeats || 0} / {record.totalSeats || 0}
                </span>
            ),
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            width: 120,
            render: (status: string) => {
                const colorMap: Record<string, string> = {
                    active: 'green',
                    inactive: 'red',
                    'sold-out': 'orange',
                };
                const labelMap: Record<string, string> = {
                    active: 'Đang bán',
                    inactive: 'Ngừng',
                    'sold-out': 'Hết vé',
                };
                return <Tag color={colorMap[status]}>{labelMap[status]}</Tag>;
            },
        },
        {
            title: 'Hành động',
            key: 'action',
            width: 150,
            fixed: 'right' as const,
            render: (_: any, record: Showtime) => (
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
                        title="Bạn có chắc muốn xóa lịch chiếu này?"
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
        <div className="admin-showtimes-page">
            <div className="page-header">
                <h2>Quản lý Lịch Chiếu</h2>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={handleAdd}
                    size="large"
                >
                    Thêm lịch chiếu
                </Button>
            </div>

            <Table
                columns={columns}
                dataSource={showtimes}
                rowKey="id"
                loading={loading}
                scroll={{ x: 1200 }}
                pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showTotal: (total) => `Tổng ${total} lịch chiếu`,
                }}
            />

            <Modal
                title={editingShowtime ? 'Sửa lịch chiếu' : 'Thêm lịch chiếu'}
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
                        name="movieId"
                        label="Phim"
                        rules={[{ required: true, message: 'Vui lòng chọn phim' }]}
                    >
                        <Select placeholder="Chọn phim" showSearch filterOption={(input, option: any) =>
                            option.children.toLowerCase().includes(input.toLowerCase())
                        }>
                            {movies.map(movie => (
                                <Option key={movie.id} value={movie.id}>
                                    {movie.title}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="theaterId"
                        label="Rạp"
                        rules={[{ required: true, message: 'Vui lòng chọn rạp' }]}
                    >
                        <Select
                            placeholder="Chọn rạp"
                            onChange={(value) => setSelectedTheater(value)}
                        >
                            {theaters.map(theater => (
                                <Option key={theater.id} value={theater.id}>
                                    {theater.name} - {theater.city}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="screenId"
                        label="Phòng chiếu"
                        rules={[{ required: true, message: 'Vui lòng chọn phòng chiếu' }]}
                    >
                        <Select placeholder="Chọn phòng chiếu" disabled={!selectedTheater}>
                            {screens.map(screen => (
                                <Option key={screen.id} value={screen.id}>
                                    {screen.name} - {screen.type}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="date"
                        label="Ngày chiếu"
                        rules={[{ required: true }]}
                    >
                        <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                    </Form.Item>

                    <Form.Item
                        name="time"
                        label="Giờ chiếu"
                        rules={[{ required: true }]}
                    >
                        <TimePicker style={{ width: '100%' }} format="HH:mm" minuteStep={15} />
                    </Form.Item>

                    <Form.Item
                        name="format"
                        label="Định dạng"
                        rules={[{ required: true }]}
                    >
                        <Select>
                            <Option value="2D">2D</Option>
                            <Option value="3D">3D</Option>
                            <Option value="IMAX">IMAX</Option>
                            <Option value="4DX">4DX</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="language"
                        label="Ngôn ngữ"
                        initialValue="Phụ đề Việt"
                        rules={[{ required: true }]}
                    >
                        <Select>
                            <Option value="Phụ đề Việt">Phụ đề Việt</Option>
                            <Option value="Lồng tiếng">Lồng tiếng</Option>
                            <Option value="Phụ đề Anh">Phụ đề Anh</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="totalSeats"
                        label="Tổng số ghế"
                        initialValue={100}
                        rules={[{ required: true }]}
                    >
                        <InputNumber min={1} style={{ width: '100%' }} />
                    </Form.Item>

                    <Form.Item
                        name="availableSeats"
                        label="Ghế còn trống"
                        initialValue={100}
                        rules={[{ required: true }]}
                    >
                        <InputNumber min={0} style={{ width: '100%' }} />
                    </Form.Item>

                    <Form.Item
                        name="status"
                        label="Trạng thái"
                        initialValue="active"
                        rules={[{ required: true }]}
                    >
                        <Select>
                            <Option value="active">Đang bán</Option>
                            <Option value="inactive">Ngừng bán</Option>
                            <Option value="sold-out">Hết vé</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item>
                        <Space>
                            <Button type="primary" htmlType="submit">
                                {editingShowtime ? 'Cập nhật' : 'Thêm mới'}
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

export default AdminShowtimesPage;
