import { Layout, Menu, Button, Dropdown, Avatar, Input, MenuProps } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import {
  HomeOutlined,
  VideoCameraOutlined,
  ShopOutlined,
  CalendarOutlined,
  GiftOutlined,
  ReadOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@routes/stores';
import { APP_CONFIG, ROUTES } from '@config';
import '../../styles/Header.css';

const { Header: AntHeader } = Layout;
const { Search } = Input;

const Header = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore();

  const menuItems = [
    {
      key: 'home',
      icon: <HomeOutlined />,
      label: <Link to={ROUTES.HOME}>Trang chủ</Link>,
    },
    {
      key: 'movies',
      icon: <VideoCameraOutlined />,
      label: <Link to={ROUTES.MOVIES}>Lịch chiếu</Link>,
    },
    {
      key: 'cinemas',
      icon: <ShopOutlined />,
      label: <Link to={ROUTES.CINEMAS}>Rạp chiếu</Link>,
    },
    {
      key: 'festivals',
      icon: <CalendarOutlined />,
      label: <Link to={ROUTES.FESTIVALS}>Liên hoan phim</Link>,
    },
    {
      key: 'promotions',
      icon: <GiftOutlined />,
      label: <Link to={ROUTES.PROMOTIONS}>Khuyến mãi</Link>,
    },
    {
      key: 'news',
      icon: <ReadOutlined />,
      label: <Link to={ROUTES.NEWS}>Tin tức</Link>,
    },
    {
      key: 'ticket-price',
      icon: <ReadOutlined />,
      label: <Link to={ROUTES.TICKET_PRICE}>Giá vé</Link>,
    },
  ];

  const userMenuItems: MenuProps['items'] = isAuthenticated()
    ? [
      {
        key: 'profile',
        icon: <UserOutlined />,
        label: 'Tài khoản',
        onClick: () => navigate(ROUTES.PROFILE),
      },
      {
        key: 'bookings',
        icon: <CalendarOutlined />,
        label: 'Vé của tôi',
        onClick: () => navigate(ROUTES.MY_BOOKINGS),
      },
      {
        type: 'divider' as const,
      },
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        label: 'Đăng xuất',
        onClick: logout,
      },
    ]
    : [
      {
        key: 'login',
        label: 'Đăng nhập',
        onClick: () => navigate(ROUTES.LOGIN),
      },
      {
        key: 'register',
        label: 'Đăng ký',
        onClick: () => navigate(ROUTES.REGISTER),
      },
    ];

  const handleSearch = (value: string) => {
    if (value.trim()) {
      navigate(`${ROUTES.MOVIES}?search=${encodeURIComponent(value)}`);
    }
  };

  return (
    <AntHeader className="app-header">
      <div className="header-container">
        <div className="header-logo">
          <Link to={ROUTES.HOME}>
            <h1>{APP_CONFIG.NAME}</h1>
          </Link>
        </div>

        <Menu
          theme="dark"
          mode="horizontal"
          items={menuItems}
          className="header-menu"
        />

        <div className="header-actions">
          <Search
            placeholder="Tìm phim, rạp, liên hoan..."
            allowClear
            onSearch={handleSearch}
            style={{ width: 250 }}
            className="header-search"
          />

          {isAuthenticated() ? (
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div className="user-avatar">
                <Avatar icon={<UserOutlined />} src={user?.avatar}>
                  {user?.fullName?.charAt(0)}
                </Avatar>
                <span className="user-name">{user?.fullName}</span>
              </div>
            </Dropdown>
          ) : (
            <div className="auth-buttons">
              <Button type="default" onClick={() => navigate(ROUTES.LOGIN)}>
                Đăng nhập
              </Button>
              <Button type="primary" onClick={() => navigate(ROUTES.REGISTER)}>
                Đăng ký
              </Button>
            </div>
          )}
        </div>
      </div>
    </AntHeader>
  );
};

export default Header;
