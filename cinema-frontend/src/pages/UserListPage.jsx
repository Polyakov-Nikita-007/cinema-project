import { useState, useEffect } from 'react';
import { useAuth } from '../api/API.jsx';
import { Link } from 'react-router-dom';

/**
 * Универсальная страница для отображения списков фильмов пользователя.
 * @param {Object} props
 * @param {'WATCHED'|'WATCH_LATER'|'LIKED'} props.type - 
 * Тип списка для отображения.
 */
export default function UserListPage({ type }) {
    const [movies, setMovies] = useState([]);
    const { user } = useAuth();

    const titles = {
        'WATCHED': 'Просмотренные фильмы',
        'WATCH_LATER': 'Смотреть позже',
        'LIKED': 'Избранное'
    };

    useEffect(() => {
        if (user) {
            fetch(`/api/lists/user/${user.id}`)
                .then(res => res.json())
                .then(lists => {
                    const ids = lists.filter(l => l.type === type)
                    .map(l => l.movieId);
                    return fetch('/api/movies')
                            .then(res => res.json()).then(allMovies => {
                        setMovies(allMovies.filter(m => ids.includes(m.id)));
                    });
                });
        }
    }, [user, type]);

    if (!user) return <h2 className="empty-state">
                            Войдите, чтобы увидеть свои списки.
                      </h2>;

    return (
        <div>
            <div className="page-header">
                <h1>{titles[type]}</h1>
                <Link to="/catalog" className="btn btn-outline btn-sm">
                В каталог</Link>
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
                            </div>
                            <div className="movie-info">
                                <h3>{movie.title}</h3>
                                <div className="movie-meta">
                                {movie.year} год</div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}