import { useState, useEffect } from 'react';
import { useAuth } from '../api/API.jsx';
import { Link } from 'react-router-dom';

/**
 * Универсальная страница для отображения списков фильмов пользователя 
 * (Просмотренные, Смотреть позже, Избранное).
 * 
 * @param {Object} props - Пропсы компонента.
 * @param {'WATCHED'|'WATCH_LATER'|'LIKED'} props.type - 
 * Тип списка для отображения.
 * @returns {JSX.Element} Компонент страницы со списком фильмов.
 */
export default function UserListPage({ type }) {
    /** 
     * @type {[Array<Object>, Function]} 
     * Массив фильмов, находящихся в текущем списке, 
     * и функция для его обновления.
     */
    const [movies, setMovies] = useState([]);

    /** 
     * @type {Object|null} 
     * Объект текущего авторизованного пользователя (получаем из контекста).
     */
    const { user } = useAuth();

    /** 
     * @type {Object<string, string>} 
     * Словарь, сопоставляющий тип списка с его русским заголовком.
     */
    const titles = {
        'WATCHED': 'Просмотренные фильмы',
        'WATCH_LATER': 'Смотреть позже',
        'LIKED': 'Избранное'
    };

    /** 
     * Эффект для загрузки ID фильмов из списка пользователя, 
     * а затем получения полных данных этих фильмов из каталога.
     */
    useEffect(() => {
        if (user) {
            fetch(`/api/lists/user/${user.id}`)
                .then(res => res.json())
                .then(lists => {
                    const ids = lists.filter(l => l.type === type).
                    map(l => l.movieId);
                    return fetch('/api/movies')
                        .then(res => res.json()).then(allMovies => {
                            setMovies(allMovies.filter(m => ids.
                            includes(m.id)));
                        });
                });
        }
    }, [user, type]);

    /**
     * Удаляет фильм из текущего списка на сервере и 
     * обновляет состояние компонента.
     * 
     * @param {React.MouseEvent} e - Событие клика 
     * (для предотвращения перехода по ссылке карточки).
     * @param {number} movieId - ID фильма, который нужно удалить из списка.
     * @returns {void}
     */
    const handleRemove = (e, movieId) => {
        e.preventDefault();
        e.stopPropagation();

        fetch(`/api/lists/${user.id}/${movieId}/${type}`, { method: 'DELETE' })
            .then(res => {
                if (res.ok) {
                    setMovies(prev => prev.filter(m => m.id !== movieId));
                }
            })
            .catch(err => console.error("Ошибка удаления:", err));
    };

    if (!user) return (
        <h2 className="empty-state">
            Войдите, чтобы увидеть свои списки.
        </h2>
    );

    return (
        <div>
            <div className="page-header">
                <h1>{titles[type]}</h1>
                <Link to="/catalog" className="btn btn-outline btn-sm">
                    В каталог
                </Link>
            </div>

            {movies.length === 0 ? (
                <div className="empty-state">В этой категории пока пусто.</div>
            ) : (
                <div className="movie-grid">
                    {movies.map(movie => (
                        <Link to={`/movie/${movie.id}`} key={movie.id}
                        className="movie-card">
                            <div className="poster-wrap">
                                <img src={movie.posterUrl} alt={movie.title} 
                                className="movie-poster" />
                                
                                <div className="poster-overlay">
                                    <div className="overlay-actions">
                                        <button 
                                            className="btn-sm btn-red" 
                                            onClick={(e) => 
                                            handleRemove(e, movie.id)}
                                            title="Удалить из списка"
                                        >
                                            ✕ Убрать из списка
                                        </button>
                                    </div>
                                </div>
                                
                            </div>
                            <div className="movie-info">
                                <h3>{movie.title}</h3>
                                <div className="movie-meta">
                                    {movie.year} год
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}