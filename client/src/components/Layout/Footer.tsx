import { Layout, Row, Col, Space, Typography } from 'antd';
import {
  FacebookOutlined,
  YoutubeOutlined,
  InstagramOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { APP_CONFIG, ROUTES } from '@config';
import '../../styles/Footer.css';

const { Footer: AntFooter } = Layout;
const { Title, Text, Paragraph } = Typography;

const Footer = () => {
  return (
    <AntFooter className="app-footer">
      <div className="footer-container">
        <Row gutter={[32, 32]}>
          <Col xs={24} sm={12} md={6}>
            <Title level={4} className="footer-title">
              {APP_CONFIG.NAME}
            </Title>
            <Paragraph className="footer-description">
              Hệ thống đặt vé xem phim trực tuyến hàng đầu Việt Nam.
              Trải nghiệm đặt vé nhanh chóng, tiện lợi và an toàn.
            </Paragraph>
            <Space size="large">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                <FacebookOutlined style={{ fontSize: 24 }} />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer">
                <YoutubeOutlined style={{ fontSize: 24 }} />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                <InstagramOutlined style={{ fontSize: 24 }} />
              </a>
            </Space>
          </Col>

          <Col xs={24} sm={12} md={6}>
            <Title level={4} className="footer-title">
              Danh mục
            </Title>
            <ul className="footer-links">
              <li><Link to={ROUTES.MOVIES}>Lịch chiếu</Link></li>
              <li><Link to={ROUTES.CINEMAS}>Rạp chiếu</Link></li>
              <li><Link to={ROUTES.FESTIVALS}>Liên hoan phim</Link></li>
              <li><Link to={ROUTES.PROMOTIONS}>Khuyến mãi</Link></li>
              <li><Link to={ROUTES.NEWS}>Tin tức</Link></li>
              <li><Link to={ROUTES.TICKET_PRICE}>Giá vé</Link></li>
            </ul>
          </Col>

          <Col xs={24} sm={12} md={6}>
            <Title level={4} className="footer-title">
              Chính sách
            </Title>
            <ul className="footer-links">
              <li><Link to="/terms">Điều khoản sử dụng</Link></li>
              <li><Link to="/privacy">Chính sách bảo mật</Link></li>
              <li><Link to="/refund">Chính sách hoàn tiền</Link></li>
              <li><Link to="/faq">Câu hỏi thường gặp</Link></li>
            </ul>
          </Col>

          <Col xs={24} sm={12} md={6}>
            <Title level={4} className="footer-title">
              Liên hệ
            </Title>
            <Space direction="vertical" className="footer-contact">
              <Text>
                <EnvironmentOutlined /> 84 Láng Hạ, Ba Đình, Hà Nội
              </Text>
              <Text>
                <PhoneOutlined /> Điện thoại: 024.35142 - Fax: 024.35142
              </Text>
              <Text>
                <MailOutlined /> Email: contact@ncc.vn
              </Text>
            </Space>
          </Col>
        </Row>

        <div className="footer-bottom">
          <Row justify="space-between" align="middle">
            <Col>
              <Text className="footer-copyright">
                © {new Date().getFullYear()} {APP_CONFIG.NAME}. All rights reserved.
              </Text>
            </Col>
            <Col>
              <Text className="footer-legal">
                Cơ quan chủ quản: BỘ VĂN HÓA, THỂ THAO VÀ DU LỊCH
              </Text>
            </Col>
          </Row>
          <Paragraph className="footer-legal-text">
            Bản quyền thuộc Trung tâm Chiếu phim Quốc gia - Giấy phép số:
            25/GP-TTĐT ngày 31/8/2020 - Chịu trách nhiệm Nội dung: Ông Đức Trung - Giám đốc
          </Paragraph>
          <Paragraph className="footer-legal-text">
            Địa chỉ: 87 Láng Hạ, Quận Ba Đình, Tp Hà Nội - Điện thoại: 024.35142778
          </Paragraph>
        </div>
      </div>
    </AntFooter>
  );
};

export default Footer;
