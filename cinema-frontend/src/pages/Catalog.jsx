import { useState, useEffect } from 'react';
import { useAuth } from '../api/API.jsx';
import { uploadFile } from '../api/upload';
import { Link, useNavigate } from 'react-router-dom';

/**
 * Каталог фильмов.
 * Отображает сетку фильмов с сортировкой, списки пользователя 
 * (избранное и т.д.) и панель администратора.
 * @returns {JSX.Element}
 */
export default function Catalog() {
        
    /** @type {[Array<Object>, Function]} Список фильмов. */
    const [movies, setMovies] = useState([]);
    
    /** @type {[Object, Function]} Списки пользователя 
     * (Просмотренные, Позже, Избранное). */
    const [userLists, setUserLists] = useState({ 
        WATCHED: [], 
        WATCH_LATER: [],
        LIKED: [] 
    });
    
    /** @type {Object} Контекст авторизации. */
    const { user } = useAuth();
    
    /** @type {Function} Функция навигации. */
    const navigate = useNavigate();

    /** @type {[string, Function]} Текущий режим сортировки. */
    const [sortBy, setSortBy] = useState('year_desc');
    
    /** @type {[boolean, Function]} Флаг отображения формы добавления. */
    const [showForm, setShowForm] = useState(false);
    
    /** @type {[Object, Function]} Данные нового фильма. */
    const [newMovie, setNewMovie] = useState({ 
        title: '',
        year: '',
        posterUrl: '', 
        genre: '', 
        description: '', 
        trailerUrl: '' 
    });
    
    /** @type {[boolean, Function]} Флаг загрузки постера. */
    const [uploadingPoster, setUploadingPoster] = useState(false);
    
    /** @type {[boolean, Function]} Флаг загрузки трейлера. */
    const [uploadingTrailer, setUploadingTrailer] = useState(false);
    
    /** @type {[Object|null, Function]} Данные редактируемого фильма. */
    const [editingMovie, setEditingMovie] = useState(null);
    
    /** @type {[boolean, Function]} Флаг загрузки постера при редактировании.*/
    const [uploadingEditPoster, setUploadingEditPoster] = useState(false);
    
    /** @type {[boolean, Function]} Флаг загрузки трейлера при редактировании.*/
    const [uploadingEditTrailer, setUploadingEditTrailer] = useState(false);
    
    /** @type {[number|null, Function]} ID фильма, ожидающего удаления. */
    const [deletingId, setDeletingId] = useState(null);
    
    /** @type {[Object|null, Function]} Данные всплывающего уведомления. */
    const [toast, setToast] = useState(null);

    /**
     * Показывает всплывающее уведомление на 3 секунды.
     * @param {string} message - Текст сообщения.
     * @param {'success'|'error'} [type='success'] - Тип уведомления.
     */
    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    /**
     * Загружает фильмы и списки текущего пользователя с сервера.
     */
    const fetchData = () => {
        fetch('/api/movies').then(res => res.json()).then(setMovies);
        if (user) {
            fetch(`/api/lists/user/${user.id}`)
                .then(res => res.json())
                .then(data => {
                    const grouped = { WATCHED: [], WATCH_LATER: [], LIKED: [] };
                    data.forEach(item => grouped[item.type].push(item.movieId));
                    setUserLists(grouped);
                })
                .catch(err => console.error(err));
        }
    };

    useEffect(() => { fetchData(); }, [user]);

    /**
     * Сортирует фильмы в зависимости от выбранного значения `sortBy`.
     * @type {Array<Object>}
     */
    const sortedMovies = [...movies].sort((a, b) => {
        if (sortBy === 'year_desc') return b.year - a.year || b.id - a.id;
        if (sortBy === 'year_asc') return a.year - b.year || a.id - b.id;
        if (sortBy === 'title_asc') return a.title.localeCompare(b.title);
        if (sortBy === 'title_desc') return b.title.localeCompare(a.title);
        if (sortBy === 'genre') return (a.genre || '').localeCompare(b.genre 
                || '');
        return 0;
    });

    /**
     * Добавляет или удаляет фильм из личного списка пользователя.
     * Если пользователь не авторизован, перенаправляет на страницу входа.
     * @param {React.MouseEvent} e - Событие клика (для остановки всплытия).
     * @param {number} movieId - ID фильма.
     * @param {'WATCHED'|'WATCH_LATER'|'LIKED'} type - Тип списка.
     */
    const toggleList = (e, movieId, type) => {
        e.preventDefault(); e.stopPropagation();
        
        if (!user) {
            navigate('/login', { 
                state: { message:
                            'Чтобы добавлять фильмы в списки, пожалуйста, войдите или зарегистрируйтесь.' } 
            });
            return;
        }

        const isActive = userLists[type].includes(movieId);
        const method = isActive ? 'DELETE' : 'POST';
        const url = isActive ? `/api/lists/${user.id}/${movieId}/${type}` :
                '/api/lists';

        fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: isActive ? null : JSON.stringify({ 
                userId: user.id, movieId, type })
        }).then(() => {
            setUserLists(prev => ({
                ...prev,
                [type]: isActive ? prev[type].filter(id => id !== movieId) :
                        [...prev[type], movieId]
            }));
        });
    };

    /**
     * Загружает постер для нового фильма.
     * @param {React.ChangeEvent<HTMLInputElement>} e
     */
    const handlePosterUpload = async (e) => {
        const file = e.target.files?.[0]; if (!file) return;
        setUploadingPoster(true);
        try { const { url } = await uploadFile(file, 'films'); 
            setNewMovie(m => ({ ...m, posterUrl: url })); }
        catch (err) { showToast(err.message, 'error'); } 
        finally { setUploadingPoster(false); }
    };

    /**
     * Загружает трейлер для нового фильма.
     * @param {React.ChangeEvent<HTMLInputElement>} e
     */
    const handleTrailerUpload = async (e) => {
        const file = e.target.files?.[0]; if (!file) return;
        setUploadingTrailer(true);
        try { const { url } = await uploadFile(file, 'trailers'); 
            setNewMovie(m => ({ ...m, trailerUrl: url })); }
        catch (err) { showToast(err.message, 'error'); } 
        finally { setUploadingTrailer(false); }
    };

    /**
     * Загружает постер при редактировании фильма.
     * @param {React.ChangeEvent<HTMLInputElement>} e
     */
    const handleEditPosterUpload = async (e) => {
        const file = e.target.files?.[0]; if (!file) return;
        setUploadingEditPoster(true);
        try { const { url } = await uploadFile(file, 'films'); 
            setEditingMovie(m => ({ ...m, posterUrl: url })); }
        catch (err) { showToast(err.message, 'error'); } 
        finally { setUploadingEditPoster(false); }
    };

    /**
     * Загружает трейлер при редактировании фильма.
     * @param {React.ChangeEvent<HTMLInputElement>} e
     */
    const handleEditTrailerUpload = async (e) => {
        const file = e.target.files?.[0]; if (!file) return;
        setUploadingEditTrailer(true);
        try { const { url } = await uploadFile(file, 'trailers'); 
            setEditingMovie(m => ({ ...m, trailerUrl: url })); }
        catch (err) { showToast(err.message, 'error'); } 
        finally { setUploadingEditTrailer(false); }
    };

    /**
     * Создает новый фильм.
     * @param {React.FormEvent} e 
     */
    const handleAddSubmit = (e) => {
        e.preventDefault();
        fetch('/api/movies', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...newMovie, 
                year: parseInt(newMovie.year) || 0 })
        }).then(() => {
            setNewMovie({ title: '', 
                year: '', 
                posterUrl: '', 
                genre: '',
                description: '', 
                trailerUrl: '' });
            setShowForm(false);
            fetchData();
            showToast('Фильм добавлен!', 'success');
        });
    };

    /**
     * Сохраняет изменения отредактированного фильма.
     * @param {React.FormEvent} e 
     */
    const handleEditSubmit = (e) => {
        e.preventDefault();
        fetch(`/api/movies/${editingMovie.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...editingMovie, 
                year: parseInt(editingMovie.year) || 0 })
        }).then(() => {
            setEditingMovie(null);
            fetchData();
            showToast('Фильм обновлен!', 'success');
        });
    };

    /**
     * Удаляет фильм (с логикой подтверждения).
     * @param {React.MouseEvent} e 
     * @param {number} id - ID фильма.
     */
    const handleDelete = (e, id) => {
        e.preventDefault(); e.stopPropagation();
        if (deletingId === id) {
            fetch(`/api/movies/${id}`, { method: 'DELETE' })
                .then(() => {
                    fetchData();
                    setDeletingId(null);
                    showToast('Фильм удален', 'success');
                });
        } else {
            setDeletingId(id);
            setTimeout(() => setDeletingId(null), 3000); 
        }
    };

    return (
        <div style={{ position: 'relative' }}>
            {toast && (
                <div className="toast-wrapper">
                    <div className={`toast ${toast.type}`}>{toast.message}</div>
                </div>
            )}

            <div className="flex-between mb-20">
                <h1>Каталог фильмов</h1>
                <div className="flex-center gap-10">
                    <div className="sort-panel">
                        <span className="text-muted">Сортировка:</span>
                        <select value={sortBy} onChange={(e) => 
                        setSortBy(e.target.value)}>
                            <option value="year_desc">
                            Сначала новые
                            </option>
                            <option value="year_asc">
                            Сначала старые
                            </option>
                            <option value="title_asc">
                            По названию (А-Я)
                            </option>
                            <option value="title_desc">
                            По названию (Я-А)
                            </option>
                            <option value="genre">
                            По жанру
                            </option>
                        </select>
                    </div>

                    {user && (user.role === 'ADMIN' ||
                            user.role === 'ROOT_ADMIN') && (
                        <button onClick={() => { setShowForm(!showForm); 
                            setEditingMovie(null); }}>
                            {showForm ? 'Отменить' : '+ Добавить фильм'}
                        </button>
                    )}
                </div>
            </div>

            {showForm && (
                <form onSubmit={handleAddSubmit} 
                className="form-panel flex-col gap-10 mb-20">
                    <div className="flex-center gap-10" style={{ 
                        flexWrap: 'wrap' }}>
                        <input type="text" placeholder="Название фильма" 
                        required value={newMovie.title} onChange={e => 
                        setNewMovie({...newMovie, title: e.target.value})} 
                        style={{ flex: '1 1 200px' }} />
                        <input type="number" placeholder="Год" min="0"
                        required value={newMovie.year} 
                        onChange={e => setNewMovie({...newMovie, 
                            year: e.target.value})} style={{ width: '100px' }}/>
                        <input type="text" placeholder="Жанр" 
                        value={newMovie.genre} 
                        onChange={e => setNewMovie({...newMovie, 
                            genre: e.target.value})} style={{ 
                            flex: '1 1 150px' }} />
                        <div className="flex-center gap-10" style={{ 
                            flex: '1 1 150px' }}>
                            {newMovie.posterUrl && <img src={newMovie.posterUrl} 
                            alt="" className="file-preview" />}
                            <label className="btn btn-outline btn-sm" 
                            style={{ cursor: 'pointer' }}>
                                {uploadingPoster ? 'Загрузка...' : 'Постер'}
                                <input type="file" accept="image/*" 
                                hidden onChange={handlePosterUpload} 
                                disabled={uploadingPoster} />
                            </label>
                        </div>
                    </div>
                    <textarea placeholder="Описание фильма..." rows="3" 
                    value={newMovie.description} onChange={e => 
                    setNewMovie({...newMovie, description: e.target.value})} />
                    <div className="flex-center gap-10" style={{ 
                        alignSelf: 'flex-start' }}>
                        <label className="btn btn-outline btn-sm" 
                        style={{ cursor: 'pointer' }}>
                            {uploadingTrailer ? 'Загрузка видео...' : 
                                    'Загрузить трейлер'}
                            <input type="file" accept="video/*" 
                            hidden onChange={handleTrailerUpload} 
                            disabled={uploadingTrailer} />
                        </label>
                        {newMovie.trailerUrl && <span 
                        className="text-muted" style={{
                            fontSize: '12px'}}>✓ Видео прикреплено</span>}
                    </div>
                    <button type="submit" 
                    className="mt-20" style={{
                        alignSelf: 'flex-start' }}>Сохранить</button>
                </form>
            )}

            {editingMovie && (
                <form onSubmit={handleEditSubmit} 
                className="form-panel flex-col gap-10 mb-20" 
                style={{ borderLeft: '4px solid var(--blue)' }}>
                    <h3>Редактирование: {editingMovie.title}</h3>
                    <div className="flex-center gap-10" 
                    style={{ flexWrap: 'wrap' }}>
                        <input type="text" required value={editingMovie.title} 
                        onChange={e => setEditingMovie({...editingMovie, 
                            title: e.target.value})} style={{ 
                            flex: '1 1 200px' }} />
                        <input type="number" min="0" 
                        required value={editingMovie.year} 
                        onChange={e => setEditingMovie({...editingMovie, 
                            year: e.target.value})} style={{ width: '100px' }}/>
                        <input type="text" placeholder="Жанр" 
                        value={editingMovie.genre || ''} 
                        onChange={e => setEditingMovie({...editingMovie, 
                            genre: e.target.value})} style={{ 
                            flex: '1 1 150px' }} />
                        <div className="flex-center gap-10" 
                        style={{ flex: '1 1 150px' }}>
                            {editingMovie.posterUrl && 
                                    <img src={editingMovie.posterUrl} 
                            alt="" className="file-preview" />}
                            <label className="btn btn-outline btn-sm" 
                            style={{ cursor: 'pointer' }}>
                                {uploadingEditPoster ? 'Загрузка...' : 'Постер'}
                                <input type="file" accept="image/*" 
                                hidden onChange={handleEditPosterUpload} 
                                disabled={uploadingEditPoster} />
                            </label>
                        </div>
                    </div>
                    <textarea placeholder="Описание..." 
                    rows="3" value={editingMovie.description || ''}
                    onChange={e => setEditingMovie({...editingMovie, 
                        description: e.target.value})} />
                    <div className="flex-center gap-10" 
                    style={{ alignSelf: 'flex-start' }}>
                        <label className="btn btn-outline btn-sm" 
                        style={{ cursor: 'pointer' }}>
                            {uploadingEditTrailer ? 'Загрузка видео...' :
                                    'Обновить трейлер'}
                            <input type="file" accept="video/*" 
                            hidden onChange={handleEditTrailerUpload} 
                            disabled={uploadingEditTrailer} />
                        </label>
                        {editingMovie.trailerUrl && 
                                <span className="text-muted" style={{
                                    fontSize: '12px'}}> 
                                    ✓ Видео прикреплено
                                </span>}
                    </div>
                    <div className="flex gap-10 mt-20">
                        <button type="submit" className="btn-blue">
                        Сохранить
                        </button>
                        <button type="button" 
                        className="btn-dark" onClick={() => 
                        setEditingMovie(null)}>Отмена</button>
                    </div>
                </form>
            )}

            <div className="movie-grid">
                {sortedMovies.map(movie => {
                    const isWatched = userLists.WATCHED.includes(movie.id);
                    const isWatchLater = userLists.WATCH_LATER.
                            includes(movie.id);
                    const isLiked = userLists.LIKED.includes(movie.id);

                    return (
                        <Link to={`/movie/${movie.id}`} key={movie.id} 
                        className="movie-card">
                            <div className="poster-wrap">
                                <img src={movie.posterUrl} alt={movie.title} 
                                className="movie-poster" />
                                <div className="card-badges">
                                    {isWatched && <span 
                                    className="card-badge badge-watched">
                                    Просмотрено</span>}
                                    {isWatchLater && <span 
                                    className="card-badge badge-watchlater">
                                    В планах</span>}
                                    {isLiked && <span 
                                    className="card-badge badge-liked">
                                    ❤ в избранном</span>}
                                </div>
                                <div className="poster-overlay">
                                    
                                    <div className="overlay-actions">
                                        <button className={`action-btn 
                                        ${isWatched ? 'active' : ''}`} 
                                        title="Просмотрено" onClick={(e) => 
                                        toggleList(e, movie.id, 'WATCHED')}>
                                        👁</button>
                                        <button className={`action-btn 
                                        ${isWatchLater ? 'active' : ''}`} 
                                        title="Смотреть позже" onClick={(e) => 
                                        toggleList(e, movie.id, 'WATCH_LATER')}>
                                        🕒</button>
                                        <button className={`action-btn 
                                        ${isLiked ? 'active' : ''}`} 
                                        title="Нравится" onClick={(e) => 
                                        toggleList(e, movie.id, 'LIKED')}>
                                        ❤</button>
                                    </div>

                                    {user && (user.role === 'ADMIN' || 
                                            user.role === 'ROOT_ADMIN') && (
                                        <div className="overlay-actions">
                                            <button className="btn-sm btn-blue" 
                                            onClick={(e) => { 
                                                e.preventDefault(); 
                                                setEditingMovie(movie); 
                                                setShowForm(false); }}>
                                                Ред.
                                            </button>
                                            <button className={`btn-sm 
                                            ${deletingId === 
                                                    movie.id ? 'btn-red' 
                                            : 'btn-dark'}`} onClick={(e)=> 
                                            handleDelete(e, movie.id)}>
                                                {deletingId === movie.id 
                                                ? 'Точно?' : 'Удал.'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="movie-info">
                                <h3>{movie.title}</h3>
                                <div className="movie-meta">
                                    {movie.year} год {movie.genre && `• 
                                    ${movie.genre}`}
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}