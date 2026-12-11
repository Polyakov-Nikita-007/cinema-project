import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';

/**
 * Страница с подробной информацией о фильме.
 * Отображает постер, описание, жанр и встроенный плеер для трейлера.
 */
export default function MovieDetail() {
        
    /** @type {Object} Параметры URL (содержит ID фильма). */
    const { id } = useParams();
    
    /** @type {Function} Функция навигации. */
    const navigate = useNavigate();
    
    /** @type {[Object|null, Function]} Данные фильма. */
    const [movie, setMovie] = useState(null);
    
    /** @type {[boolean, Function]} Флаг загрузки данных. */
    const [loading, setLoading] = useState(true);
    
    /** @type {[string, Function]} Текст ошибки. */
    const [error, setError] = useState('');
    
    /** @type {[boolean, Function]} Флаг включения плеера с трейлером. */
    const [isPlaying, setIsPlaying] = useState(false);

    /** Загружает данные о фильме по его ID. */
    useEffect(() => {
        fetch(`/api/movies/${id}`)
            .then(res => {
                if (!res.ok) throw new Error('Фильм не найден');
                return res.json();
            })
            .then(setMovie)
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <p className="text-muted">Загрузка...</p>;
    
    if (error) return (
        <div className="error-page">
            <div className="icon">🎬</div>
            <h1>Фильм не найден</h1>
            <p>{error}</p>
            <button onClick={() => navigate('/catalog')}>В каталог</button>
        </div>
    );

    return (
        <div>
            <Link to="/catalog" className="back-link">
                ← Назад в каталог
            </Link>
        
            <div className="movie-detail-page">
                <div className="movie-detail-poster">
                    <img src={movie.posterUrl} alt={movie.title} />
                </div>
        
                <div className="movie-detail-info">
                    <h1>{movie.title}</h1>
                    <div className="movie-detail-meta">
                        <span>{movie.year} год</span>
                        {movie.genre && (
                            <>
                                <span className="dot">•</span>
                                <span className="genre-tag">{movie.genre}</span>
                            </>
                        )}
                    </div>
        
                    <h3>Описание</h3>
                    <div className="movie-description">
                        {movie.description || 'Описание пока отсутствует...'}
                    </div>

                    {movie.trailerUrl && (
                        <div className="trailer-section">
                            {!isPlaying ? (
                                <button className="btn btn-red" onClick={() => 
                                    setIsPlaying(true)}>
                                    ▶ Смотреть трейлер
                                </button>
                            ) : (
                                <div className="video-container">
                                    <video src={movie.trailerUrl} 
                                        controls autoPlay>
                                        Ваш браузер не поддерживает видео.
                                    </video>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}