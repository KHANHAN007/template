import { useEffect, useState } from 'react';
import {
    Table,
    Button,
    Space,
    Modal,
    Form,
    Input,
    Select,
    DatePicker,
    message,
    Tag,
    Popconfirm,
    Image,
} from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
} from '@ant-design/icons';
import { moviesApi } from '@routes/services';
import { genresApi } from '@/services/api';
import { useAdminStore } from '@routes/stores';
import type { Movie, Genre } from '@/types';
import dayjs from 'dayjs';
import '../../styles/AdminMovies.css';

const { TextArea } = Input;
const { Option } = Select;

const AdminMoviesPage = () => {
    const { movies, moviesLoading, setMovies, setMoviesLoading, addMovie, updateMovie, removeMovie } = useAdminStore();
    const [genres, setGenres] = useState<Genre[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
    const [form] = Form.useForm();

    useEffect(() => {
        fetchMovies();
        fetchGenres();
    }, []);

    const fetchMovies = async () => {
        try {
            setMoviesLoading(true);
            const response = await moviesApi.getAll();
            setMovies(response.data || []);
        } catch (error) {
            message.error('Không thể tải danh sách phim');
        } finally {
            setMoviesLoading(false);
        }
    };

    const fetchGenres = async () => {
        try {
            const response = await genresApi.getAll();
            setGenres(response.data || []);
        } catch (error) {
            message.error('Không thể tải thể loại');
        }
    };

    const handleAdd = () => {
        setEditingMovie(null);
        form.resetFields();
        setModalVisible(true);
    };

    const handleEdit = (movie: Movie) => {
        setEditingMovie(movie);
        form.setFieldsValue({
            ...movie,
            releaseDate: dayjs(movie.releaseDate),
        });
        setModalVisible(true);
    };

    const handleDelete = async (id: number) => {
        try {
            await moviesApi.delete(id);
            removeMovie(id); // Update store
            message.success('Xóa phim thành công');
        } catch (error) {
            message.error('Không thể xóa phim');
        }
    };

    const handleSubmit = async (values: any) => {
        try {
            const movieData = {
                ...values,
                releaseDate: values.releaseDate.format('YYYY-MM-DD'),
            };

            if (editingMovie) {
                const response = await moviesApi.update(editingMovie.id, movieData);
                updateMovie(editingMovie.id, response.data); // Update store
                message.success('Cập nhật phim thành công');
            } else {
                const response = await moviesApi.create(movieData);
                addMovie(response.data); // Update store
                message.success('Thêm phim thành công');
            }

            setModalVisible(false);
        } catch (error) {
            message.error('Có lỗi xảy ra');
        }
    };

    const columns = [
        {
            title: 'Poster',
            dataIndex: 'poster',
            key: 'poster',
            width: 80,
            render: (poster: string) => (
                <Image src={poster} alt="poster" width={50} />
            ),
        },
        {
            title: 'Tên phim',
            dataIndex: 'title',
            key: 'title',
            width: 200,
        },
        {
            title: 'Tên tiếng Anh',
            dataIndex: 'englishTitle',
            key: 'englishTitle',
            width: 200,
        },
        {
            title: 'Thể loại',
            dataIndex: 'genreIds',
            key: 'genreIds',
            render: (genreIds: number[]) => (
                <>
                    {genreIds.map(id => {
                        const genre = genres.find(g => g.id === id);
                        return genre ? <Tag key={id}>{genre.name}</Tag> : null;
                    })}
                </>
            ),
        },
        {
            title: 'Thời lượng',
            dataIndex: 'duration',
            key: 'duration',
            width: 100,
            render: (duration: number) => `${duration} phút`,
        },
        {
            title: 'Đánh giá',
            dataIndex: 'rating',
            key: 'rating',
            width: 100,
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            width: 120,
            render: (status: string) => (
                <Tag color={status === 'now-showing' ? 'green' : 'blue'}>
                    {status === 'now-showing' ? 'Đang chiếu' : 'Sắp chiếu'}
                </Tag>
            ),
        },
        {
            title: 'Ngày phát hành',
            dataIndex: 'releaseDate',
            key: 'releaseDate',
            width: 120,
            render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
        },
        {
            title: 'Hành động',
            key: 'action',
            width: 150,
            fixed: 'right' as const,
            render: (_: any, record: Movie) => (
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
                        title="Bạn có chắc muốn xóa phim này?"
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
        <div className="admin-movies-page">
            <div className="page-header">
                <h2>Quản lý Phim</h2>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={handleAdd}
                    size="large"
                >
                    Thêm phim mới
                </Button>
            </div>

            <Table
                columns={columns}
                dataSource={movies}
                rowKey="id"
                loading={moviesLoading}
                scroll={{ x: 1200 }}
                pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showTotal: (total) => `Tổng ${total} phim`,
                }}
            />

            <Modal
                title={editingMovie ? 'Sửa phim' : 'Thêm phim mới'}
                open={modalVisible}
                onCancel={() => setModalVisible(false)}
                footer={null}
                width={800}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                >
                    <Form.Item
                        name="title"
                        label="Tên phim"
                        rules={[{ required: true, message: 'Vui lòng nhập tên phim' }]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        name="englishTitle"
                        label="Tên tiếng Anh"
                        rules={[{ required: true }]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        name="description"
                        label="Mô tả"
                        rules={[{ required: true }]}
                    >
                        <TextArea rows={4} />
                    </Form.Item>

                    <Form.Item
                        name="genreIds"
                        label="Thể loại"
                        rules={[{ required: true, message: 'Vui lòng chọn thể loại' }]}
                    >
                        <Select mode="multiple" placeholder="Chọn thể loại">
                            {genres.map(genre => (
                                <Option key={genre.id} value={genre.id}>
                                    {genre.name}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="director"
                        label="Đạo diễn"
                        rules={[{ required: true }]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        name="cast"
                        label="Diễn viên"
                        rules={[{ required: true }]}
                    >
                        <Select mode="tags" placeholder="Nhập tên diễn viên" />
                    </Form.Item>

                    <Form.Item
                        name="duration"
                        label="Thời lượng (phút)"
                        rules={[{ required: true }]}
                    >
                        <Input type="number" />
                    </Form.Item>

                    <Form.Item
                        name="rating"
                        label="Đánh giá độ tuổi"
                        rules={[{ required: true }]}
                    >
                        <Select>
                            <Option value="P">P - Phổ biến</Option>
                            <Option value="K">K - Dưới 13 tuổi</Option>
                            <Option value="T13">T13 - Từ 13 tuổi</Option>
                            <Option value="T16">T16 - Từ 16 tuổi</Option>
                            <Option value="T18">T18 - Từ 18 tuổi</Option>
                            <Option value="C">C - Cấm chiếu</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="language"
                        label="Ngôn ngữ"
                        rules={[{ required: true }]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        name="releaseDate"
                        label="Ngày phát hành"
                        rules={[{ required: true }]}
                    >
                        <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                    </Form.Item>

                    <Form.Item
                        name="status"
                        label="Trạng thái"
                        rules={[{ required: true }]}
                    >
                        <Select>
                            <Option value="now-showing">Đang chiếu</Option>
                            <Option value="coming-soon">Sắp chiếu</Option>
                            <Option value="ended">Ngừng chiếu</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="poster"
                        label="URL Poster"
                        rules={[{ required: true }]}
                    >
                        <Input placeholder="https://example.com/poster.jpg" />
                    </Form.Item>

                    <Form.Item
                        name="banner"
                        label="URL Banner"
                    >
                        <Input placeholder="https://example.com/banner.jpg" />
                    </Form.Item>

                    <Form.Item
                        name="trailer"
                        label="URL Trailer"
                    >
                        <Input placeholder="https://youtube.com/watch?v=..." />
                    </Form.Item>

                    <Form.Item>
                        <Space>
                            <Button type="primary" htmlType="submit">
                                {editingMovie ? 'Cập nhật' : 'Thêm mới'}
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

export default AdminMoviesPage;
