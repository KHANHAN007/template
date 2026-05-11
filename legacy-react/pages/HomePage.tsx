// LEGACY REACT COMPONENT
// Convert this to Thymeleaf template
// DO NOT use React in final system

import { Button, Carousel, Col, message, Row, Spin, Typography } from 'antd'
import { useEffect, useState, useRef } from 'react'
import { moviesApi, newsApi, promotionsApi, bannersApi } from '@routes/services';
import { Banner, HeroBanner, Movie, News, Promotion } from '@/types'
import { Link } from 'react-router-dom';
import { ROUTES } from '@config';
import '../styles/HomePage.css';
import MovieCard from '@/components/Movie/MovieCard';
const { Title } = Typography;
function HomePage() {
    const [nowShowingMovies, setNowShowingMovies] = useState<Movie[]>([]);
    const [comingSoonMovies, setComingSoonMovies] = useState<Movie[]>([]);
    const [promotions, setPromotions] = useState<Promotion[]>([]);
    const [news, setNews] = useState<News[]>([]);
    const [banners, setBanners] = useState<Banner[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentSlide, setCurrentSlide] = useState(0);
    const mainCarouselRef = useRef<any>(null);

    const heroBanners: HeroBanner[] = banners.map((banner): HeroBanner => {
        if (banner.type === 'event') {
            return {
                type: 'event',
                image: banner.image || '',
                title: banner.title,
                link: banner.link,
            }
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
            }
        }
    }).filter(b => b.type === 'movie' || b.image);
    useEffect(() => {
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
            <div className='loading-container'>
                <Spin size="large" />
            </div>
        );
    }
    return (
        <div className="home-page">
            <section className="hero-section">
                <Carousel
                    ref={mainCarouselRef}
                    autoplay
                    autoplaySpeed={5000}
                    effect="fade"
                    className="hero-carousel"
                    beforeChange={(from, to) => setCurrentSlide(to)}
                >
                    {heroBanners.map((banner, index) => {
                        if (banner.type === 'event') {
                            return (
                                <div key={index} className="hero-slide">
                                    <div className="slide-elements">
                                        <div className="background-fade" style={{ backgroundImage: `url(${banner.image})` }} />
                                        <div className="cover-fade">
                                            <div className="cover-image">
                                                <img src={banner.image} alt="Banner" loading="lazy" />
                                            </div>
                                        </div>
                                        <div className="hero-vignette" />
                                    </div>
                                </div>
                            );
                        } else {
                            const movie = banner.movie;
                            return (
                                <div key={index} className="hero-slide">
                                    <div className="slide-elements">
                                        <div className="background-fade" style={{ backgroundImage: `url(${movie.banner || movie.poster})` }} />
                                        <div className="cover-fade">
                                            <div className="cover-image">
                                                <img src={movie.banner || movie.poster} alt={movie.title} loading="lazy" />
                                            </div>
                                        </div>
                                        <div className="hero-vignette" />
                                        <div className="safe-area">
                                            <div className="slide-content">
                                                <div className="media-item">
                                                    {movie.logo ? (
                                                        <div className="media-title-image">
                                                            <img src={movie.logo} alt={movie.title} loading="lazy" />
                                                        </div>
                                                    ) : (
                                                        <h3 className="media-title">
                                                            <Link to={ROUTES.MOVIE_DETAIL.replace(':id', String(movie.id))}>{movie.title}</Link>
                                                        </h3>
                                                    )}
                                                    {movie.englishTitle && (
                                                        <h3 className="media-alias-title">
                                                            <Link to={ROUTES.MOVIE_DETAIL.replace(':id', String(movie.id))}>{movie.englishTitle}</Link>
                                                        </h3>
                                                    )}
                                                    <div className="hl-tags">
                                                        <div className="tag-imdb"><span>{movie.rating || '8.5'}</span></div>
                                                        <div className="tag-classic"><span>{new Date(movie.releaseDate).getFullYear() || '2024'}</span></div>
                                                        <div className="tag-classic"><span>{movie.duration || '120'}p</span></div>
                                                    </div>
                                                    <div className="description lim-3">{movie.description}</div>
                                                    <div className="touch">
                                                        <Link className="button-play" to={ROUTES.MOVIE_DETAIL.replace(':id', String(movie.id))}>
                                                            <i className="fa-solid fa-play"></i>
                                                        </Link>
                                                        <div className="touch-group">
                                                            <div className="item" style={{ borderRight: '2px solid #ffffff10' }}>
                                                                <i className="fa-solid fa-heart" style={{ border: 'none' }} ></i>
                                                            </div>
                                                            <div className="item">
                                                                <i className="fa-solid fa-info" style={{ border: 'none' }}></i>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        }
                    })}
                </Carousel>

                {/* Thumbnail Navigation */}
                <div className="hero-thumbnails">
                    <div className="thumbnails-container">
                        {heroBanners.map((banner, index) => {
                            const image = banner.type === 'movie' ? (banner.movie.poster || banner.movie.banner) : banner.image;
                            return (
                                <div
                                    key={index}
                                    className={`thumbnail-item ${currentSlide === index ? 'active' : ''}`}
                                    onClick={() => mainCarouselRef.current?.goTo(index)}
                                >
                                    <img src={image} alt={banner.type === 'movie' ? banner.movie.title : 'Banner'} />
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>
            <section className="section movies-section">
                <Row gutter={[30, 16]}>
                    <Col xs={24} lg={18}>
                        <div className="main-content">
                            <div className="movies-list">
                                <div className="section-header">
                                    <Title level={2} className='section-text'>
                                        <span className="section-icon"></span> Phim đang chiếu
                                    </Title>
                                    <Link to={ROUTES.MOVIES}>
                                        <Button type="link" className="view-all-btn">
                                            Xem tất cả
                                        </Button>
                                    </Link>
                                </div>
                                <Row gutter={[32, 24]}>
                                    {nowShowingMovies.map((movie) => (
                                        <Col xs={12} sm={8} md={6} key={movie.id}>
                                            <MovieCard movie={movie} />
                                        </Col>
                                    ))}
                                </Row>
                            </div>
                            {comingSoonMovies.length > 0 && (
                                <div className="movies-list">
                                    <div className="section-header">
                                        <Title level={2} className='section-text'>
                                            <span className="section-icon"></span> Phim sắp chiếu
                                        </Title>
                                        <Link to={ROUTES.MOVIES}>
                                            <Button type="link" className="view-all-btn">
                                                Xem tất cả
                                            </Button>
                                        </Link>
                                    </div>
                                    <Row gutter={[32, 24]}>
                                        {comingSoonMovies.map((movie) => (
                                            <Col xs={12} sm={8} md={6} key={movie.id}>
                                                <MovieCard movie={movie} />
                                            </Col>
                                        ))}
                                    </Row>
                                </div>
                            )}
                        </div>
                    </Col>

                    <Col xs={24} lg={6}>
                        <div className="sidebar">
                            <div className="section-header">
                                <Title level={2} className='section-text'>Khuyến mãi</Title>
                                <Link to={ROUTES.PROMOTIONS}>
                                    <Button type="link" className="view-all-btn">
                                        Xem tất cả
                                    </Button>
                                </Link>
                            </div>
                            <div className="section-list">
                                {promotions.slice(0, 3).map((promo) => (
                                    <div key={promo.id} className="section-card">
                                        <img src={promo.image} alt={promo.title} />
                                    </div>
                                ))}
                            </div>

                            <div className="section-header" style={{ marginTop: 24 }}>
                                <Title level={2} className='section-text'>Sự kiện</Title>
                                <Link to={ROUTES.NEWS}>
                                    <Button type="link" className="view-all-btn">
                                        Xem tất cả
                                    </Button>
                                </Link>
                            </div>
                            <div className="section-list">
                                {news.slice(0, 3).map((item) => (
                                    <div key={item.id} className="section-card">
                                        <img src={item.image} alt={item.title} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Col>
                </Row>
            </section>
        </div>
    );
}

export default HomePage
