import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

/**
 * Главная страница сайта.
 * Отображает приветственный баннер, карусели с последними фильмами/новостями и 
 * аптайм сервера.
 */
export default function Home() {
        
    /** @type {[Array<Object>, Function]} Список последних фильмов. */
    const [films, setFilms] = useState([]);
    
    /** @type {[Array<Object>, Function]} Список последних новостей. */
    const [news, setNews] = useState([]);
    
    /** @type {[Object|null, Function]} Данные об аптайме сервера. */
    const [uptime, setUptime] = useState(null);
    
    /** @type {[number, Function]} Количество секунд работы сервера */
    const [displaySeconds, setDisplaySeconds] = useState(0);
    
    /** @type {[string|null, Function]} Время запуска сервера в формате ISO. */
    const [startedAt, setStartedAt] = useState(null);

    /** Загружает и сортирует фильмы и новости. */
    useEffect(() => {
        fetch('/api/movies').then(r => r.json()).then(d => {
            const sortedFilms = d.sort((a, b) => b.year - a.year || b.id - 
                    a.id);
            setFilms(sortedFilms.slice(0, 6)); 
        });
        
        fetch('/api/news').then(r => r.json()).then(d => {
            const sortedNews = d.sort((a, b) => b.date - a.date || b.id - a.id);
            setNews(sortedNews.slice(0, 3)); 
        });
    }, []);

    /** раз в минуту синхронизирует время работы сервера. */
    useEffect(() => {
        const load = () => {
            fetch('/api/server/uptime')
                .then(r => r.json())
                .then(data => {
                    setUptime(data);
                    setStartedAt(data.startedAt);
                    setDisplaySeconds(data.totalSeconds);
                })
                .catch(() => {});
        };
        load();
        const id = setInterval(load, 60000);
        return () => clearInterval(id);
    }, []);

    /** Локальный таймер, увеличивающий счетчик каждую секунду. */
    useEffect(() => {
        if (!startedAt) return;
        const id = setInterval(() => {
            setDisplaySeconds(prev => prev + 1);
        }, 1000);
        return () => clearInterval(id);
    }, [startedAt]);

    /** Форматирует секунды в читаемый вид (дни, часы, минуты, секунды) */
    const fmt = (s) => {
        if (s == null) return '—';
        const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600);
        const m = Math.floor((s % 3600) / 60), sec = s % 60;
        const p = [];
        if (d) p.push(`${d} д`);
        if (h || d) p.push(`${h} ч`);
        p.push(`${m} м ${sec} с`);
        return p.join(' ');
    };

    return (
        <div>
            <div className="hero">
                <h1>Добро пожаловать в DYNASTY!</h1>
                <p>
                    Отслеживайте фильмы, которые вы посмотрели.<br />
                    Сохраняйте те, которые хотите посмотреть.<br />
                    Расскажите друзьям о том, что вам понравилось.
                </p>
                <div className="flex-center gap-20">
                    <Link to="/catalog" className="btn hero-btn">
                    Перейти в каталог</Link>
                    <Link to="/news" className="btn btn-outline hero-btn">
                    Читать новости</Link>
                </div>
            </div>

            <section className="carousel-section">
                <div className="carousel-header">
                    <h2>Популярные фильмы</h2>
                    <Link to="/catalog" className="btn btn-outline btn-sm">
                    Все фильмы →</Link>
                </div>
                {films.length === 0 ? (
                    <p className="text-muted">Фильмов пока нет</p>
                ) : (
                    <div className="carousel-track">
                        {films.map(m => (
                            <Link to={`/movie/${m.id}`} key={m.id} 
                            className="carousel-item movie-card">
                                <div className="poster-wrap">
                                    <img src={m.posterUrl} alt={m.title} 
                                    className="movie-poster" />
                                </div>
                                <div className="movie-info">
                                    <h3>{m.title}</h3>
                                    <div className="movie-meta">
                                    {m.year} год</div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            <section className="carousel-section">    
                <div className="carousel-header">
                    <h2>Последние новости</h2>
                    <Link to="/news" className="btn btn-outline btn-sm">
                    Все новости →</Link>
                </div>
                {news.length === 0 ? (
                    <p className="text-muted">Новостей пока нет</p>
                ) : (
                    <div className="carousel-track">
                        {news.map(n => (
                            <Link to={`/news/${n.id}`} key={n.id} 
                            className="carousel-item news-carousel-item">
                                <div className="news-img-wrap">
                                    {n.posterUrl ? (
                                        <img src={n.posterUrl} alt={n.title} 
                                        className="news-carousel-img" />
                                    ) : (
                                        <div className="no-image-placeholder">
                                        📰</div>
                                    )}
                                </div>
                                <div className="movie-info">
                                    <h3>{n.title}</h3>
                                    <div className="movie-meta">{n.date}</div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            <div className="uptime-bar">
                <span className="uptime-dot" />
                Сервер работает: <strong>{startedAt ? fmt(displaySeconds) :
                        'загрузка...'}</strong>
                {uptime?.startedAt && (
                    <span className="uptime-started-at">
                        запущен {new Date(uptime.startedAt)
                                .toLocaleString('ru-RU')}
                    </span>
                )}
            </div>
        </div>
    );
}