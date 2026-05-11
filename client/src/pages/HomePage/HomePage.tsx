import { useEffect, useState } from 'react';
import { Row, Col, Carousel, Typography, Button, Spin, message } from 'antd';
import { RightOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { moviesApi, newsApi, promotionsApi, bannersApi, Banner } from '@routes/services';
import { MovieCard } from '@routes/components';
import { ROUTES } from '@config';
import type { Movie, News, Promotion } from '@/types';
import '../../styles/HomePage.css';

const { Title } = Typography;

type HeroBanner =
  | { type: 'event'; image: string; title?: string; link?: string }
  | { type: 'movie'; movie: Movie };

const HomePage = () => {
  const [nowShowingMovies, setNowShowingMovies] = useState<Movie[]>([]);
  const [comingSoonMovies, setComingSoonMovies] = useState<Movie[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);

  // Build hero banners from API data
  const heroBanners: HeroBanner[] = banners.map((banner): HeroBanner => {
    if (banner.type === 'event') {
      return {
        type: 'event',
        image: banner.image || '',
        title: banner.title,
        link: banner.link,
      };
    } else {
      const movie = nowShowingMovies.find(m => m.id === banner.movieId);
      if (movie) {
        return {
          type: 'movie',
          movie: movie,
        };
      }
      return {
        type: 'event',
        image: '',
      };
    }
  }).filter(b => b.type === 'movie' || b.image); useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [nowShowing, comingSoon, promotionsData, newsData, bannersData] = await Promise.all([
        moviesApi.getNowShowing(),
        moviesApi.getComingSoon(),
        promotionsApi.getActive(),
        newsApi.getLatest(6),
        bannersApi.getActive(),
      ]);

      setNowShowingMovies(nowShowing.data || []);
      setComingSoonMovies(comingSoon.data || []);
      setPromotions(promotionsData.data || []);
      setNews(newsData.data || []);
      setBanners(bannersData.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      message.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="home-page">
      {/* Hero Banner */}
      <section className="hero-section">
        <Carousel autoplay autoplaySpeed={5000} effect="fade" className="hero-carousel">
          {heroBanners.map((banner, index) => {
            if (banner.type === 'event') {
              // Event banner - just image, no overlay
              return (
                <div key={index} className="hero-slide">
                  <div
                    className="hero-background hero-event"
                    style={{ backgroundImage: `url(${banner.image})` }}
                  />
                </div>
              );
            } else {
              // Movie banner - with text overlay
              const movie = banner.movie;
              return (
                <div key={index} className="hero-slide">
                  <div
                    className="hero-background"
                    style={{ backgroundImage: `url(${movie.banner || movie.poster})` }}
                  >
                    <div className="hero-overlay">
                      <div className="hero-content">
                        <Title level={1} className="hero-title">
                          {movie.title}
                        </Title>
                        <p className="hero-description">{movie.description}</p>
                        <div className="hero-actions">
                          <Link to={ROUTES.MOVIE_DETAIL.replace(':id', String(movie.id))}>
                            <Button type="primary" size="large">
                              Đặt vé ngay
                            </Button>
                          </Link>
                          <Link to={ROUTES.MOVIE_DETAIL.replace(':id', String(movie.id))}>
                            <Button size="large" className="btn-outline">
                              Chi tiết
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }
          })}
        </Carousel>
      </section>      {/* Now Showing Movies */}
      <section className="section movies-section">
        <div className="section-header">
          <Title level={2}>
            <span className="section-icon">🎬</span> Phim đang chiếu
          </Title>
          <Link to={ROUTES.MOVIES}>
            <Button type="link" className="view-all-btn">
              Xem tất cả <RightOutlined />
            </Button>
          </Link>
        </div>
        <Row gutter={[16, 24]}>
          {nowShowingMovies.map((movie) => (
            <Col xs={12} sm={8} md={6} lg={4} key={movie.id}>
              <MovieCard movie={movie} />
            </Col>
          ))}
        </Row>
      </section>

      {/* Promotions */}
      {promotions.length > 0 && (
        <section className="section promotions-section">
          <div className="section-header">
            <Title level={2}>
              <span className="section-icon">🎁</span> Khuyến mãi
            </Title>
            <Button type="link" className="view-all-btn" onClick={() => window.location.href = ROUTES.PROMOTIONS}>
              Xem tất cả <RightOutlined />
            </Button>
          </div>
          <Row gutter={[16, 16]}>
            {promotions.map((promo) => (
              <Col xs={24} sm={12} md={8} lg={8} key={promo.id}>
                <div className="promotion-card">
                  <img src={promo.image} alt={promo.title} />
                </div>
              </Col>
            ))}
          </Row>
        </section>
      )}

      {/* Coming Soon */}
      {comingSoonMovies.length > 0 && (
        <section className="section movies-section">
          <div className="section-header">
            <Title level={2}>
              <span className="section-icon">🎥</span> Phim sắp chiếu
            </Title>
            <Link to={ROUTES.MOVIES}>
              <Button type="link" className="view-all-btn">
                Xem tất cả <RightOutlined />
              </Button>
            </Link>
          </div>
          <Row gutter={[16, 24]}>
            {comingSoonMovies.map((movie) => (
              <Col xs={12} sm={8} md={6} lg={4} key={movie.id}>
                <MovieCard movie={movie} />
              </Col>
            ))}
          </Row>
        </section>
      )}

      {/* Events / News */}
      {news.length > 0 && (
        <section className="section events-section">
          <div className="section-header">
            <Title level={2}>
              <span className="section-icon">📢</span> Sự kiện
            </Title>
            <Button type="link" className="view-all-btn" onClick={() => window.location.href = ROUTES.NEWS}>
              Xem tất cả <RightOutlined />
            </Button>
          </div>
          <Row gutter={[16, 16]}>
            {news.slice(0, 4).map((item) => (
              <Col xs={24} sm={12} md={12} lg={6} key={item.id}>
                <Link to={ROUTES.NEWS_DETAIL.replace(':slug', item.slug)} className="event-card">
                  <img src={item.image} alt={item.title} />
                </Link>
              </Col>
            ))}
          </Row>
        </section>
      )}
    </div>
  );
};

export default HomePage;
