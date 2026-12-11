import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../api/API.jsx';
import { uploadFile } from '../api/upload';

/**
 * Страница новостей.
 * Отображает список новостей, позволяет администраторам и 
 * модераторам управлять ими.
 * @returns {JSX.Element}
 */
export default function News() {
        
    /** @type {[Array<Object>, Function]} Список новостей. */
    const [news, setNews] = useState([]);
    
    /** @type {Object} Контекст авторизации. */
    const { user } = useAuth();
    
    /** @type {Function} Функция навигации. */
    const navigate = useNavigate();

    /** @type {[boolean, Function]} 
     * Флаг отображения формы редактирования/создания. */
    const [isEditing, setIsEditing] = useState(false);
    
    /** @type {[Object, Function]} Данные текущей новости (для формы). */
    const [currentNews, setCurrentNews] = useState({ 
        id: null, 
        title: '', 
        content: '', 
        date: new Date().getFullYear(), 
        posterUrl: '' 
    });
    
    /** @type {[boolean, Function]} Флаг загрузки картинки. */
    const [uploadingImage, setUploadingImage] = useState(false);
    
    /** @type {[string, Function]} Текст ошибки. */
    const [error, setError] = useState('');
    
    /** @type {[number|null, Function]} ID новости, ожидающей удаления. */
    const [deletingId, setDeletingId] = useState(null);

    /** Загружает список новостей с сервера. @returns {void} */
    const fetchNews = () => {
        fetch('/api/news').then(r => r.json()).then(setNews);
    };

    useEffect(() => { fetchNews(); }, []);

    /** @type {boolean} Флаг, указывающий,
     *  может ли текущий пользователь редактировать новости. */
    const canEditNews = user && (user.role === 'MODERATOR' || 
            user.role === 'ADMIN' || user.role === 'ROOT_ADMIN');

    /** Загружает картинку для новости. */
    const handleImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingImage(true);
        try {
            const { url } = await uploadFile(file, 'news');
            setCurrentNews(n => ({ ...n, posterUrl: url }));
        } catch (err) { setError(err.message); }
        finally { setUploadingImage(false); }
    };

    /** Сохраняет новость (создание или обновление). */
    const handleSubmit = async (e) => {
        e.preventDefault();
        const method = currentNews.id ? 'PUT' : 'POST';
        const url = currentNews.id ? `/api/news/${currentNews.id}` 
        : '/api/news';

        try {
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    ...currentNews, 
                    date: parseInt(currentNews.date) || 
                            new Date().getFullYear()
                })
            });
            
            if (!res.ok) {
                const errorData = await res.json().catch(() => null);
                throw new Error(errorData?.message || 
                        `Ошибка сервера: ${res.status}`);
            }
            
            setIsEditing(false);
            setCurrentNews({ id: null, title: '', content: '', 
                date: new Date().getFullYear(), posterUrl: '' });
            fetchNews();
        } catch (err) { 
            setError(err.message); 
        }
    };

    /** Включает режим редактирования новости. */
    const handleEdit = (e, item) => {
        e.stopPropagation();
        setCurrentNews(item);
        setIsEditing(true);
        window.scrollTo(0, 0);
    };

    /** Удаляет новость (с логикой подтверждения). */
    const handleDelete = (e, id) => {
        e.stopPropagation();

        if (deletingId === id) {
            fetch(`/api/news/${id}`, { method: 'DELETE' })
                .then(() => {
                    fetchNews();
                    setDeletingId(null);
                })
                .catch(() => setError('Ошибка при удалении новости'));
        } else {
            setDeletingId(id);
            setTimeout(() => setDeletingId(null), 3000);
        }
    };

    return (
        <div>
            <div className="flex-between mb-20">
                <h1>Новости кинотеатра</h1>
                {canEditNews && !isEditing && (
                    <button onClick={() => 
            setIsEditing(true)}>+ Добавить новость</button>
                )}
            </div>

            {isEditing && canEditNews && (
                <form onSubmit={handleSubmit} 
                className="form-panel flex-col gap-10">
                    <h2>{currentNews.id ? 
                    'Редактировать новость' : 'Новая новость'}</h2>
                    {error && <div className="alert alert-error">{error}</div>}
                    
                    <input type="text" placeholder="Заголовок" required
                           value={currentNews.title} onChange={e => 
                           setCurrentNews({ ...currentNews, 
                               title: e.target.value })} />
                    
                    <textarea placeholder="Текст новости" required rows="5"
                              value={currentNews.content} 
                              onChange={e => 
                              setCurrentNews({ ...currentNews, 
                                  content: e.target.value })} />
                    
                    <div className="flex-center gap-10">
                        <input type="number" placeholder="Год" 
                        min="0" 
                        required style={{ width: '100px' }}
                               value={currentNews.date} 
                               onChange={e => 
                               setCurrentNews({ ...currentNews,
                                   date: e.target.value })} />
                        
                        <div className="flex-center gap-10">
                            {currentNews.posterUrl && <img src=
                            {currentNews.posterUrl} alt=""
                            className="file-preview-sm" />}
                            <label className="btn btn-outline btn-sm" 
                            style={{ cursor: 'pointer' }}>
                                {uploadingImage ? 'Загрузка...' :
                                        'Выбрать фото'}
                                <input type="file" accept="image/*" 
                                hidden onChange={handleImageUpload} 
                                disabled={uploadingImage} />
                            </label>
                        </div>
                    </div>

                    <div className="flex gap-10 mt-20">
                        <button type="submit" className="btn-green">
                        Сохранить</button>
                        <button type="button" className="btn-dark" 
                        onClick={() => { setIsEditing(false); 
                            setCurrentNews({ id: null, 
                                title: '', 
                                content: '', 
                                date: new Date().getFullYear(), 
                                posterUrl: '' }); }}>Отмена</button>
                    </div>
                </form>
            )}

            <div className="news-grid">
                {news.map(n => (
                    <div key={n.id} className="news-card" onClick={() => 
                        navigate(`/news/${n.id}`)}>
                        {n.posterUrl && (
                            <div className="news-card-image">
                                <img src={n.posterUrl} alt="" />
                            </div>
                        )}
                        <h3>{n.title}</h3>
                        <p>{n.content.length > 140 ? n.content.slice(0, 140) + 
                                '…' : n.content}</p>
                        <span className="news-date">{n.date}</span>

                        {canEditNews && (
                            <div className="flex gap-10 mt-20">
                                <button 
                                    className="btn-sm btn-blue w-100" 
                                    onClick={(e) => handleEdit(e, n)}
                                >
                                    Ред.
                                </button>
                                
                                <button 
                                    className={`btn-sm w-100 ${deletingId ===
                                            n.id ? 'btn-red' : 'btn-dark'}`} 
                                    onClick={(e) => handleDelete(e, n.id)}
                                >
                                    {deletingId === n.id ? 'Точно?' : 'Удал.'}
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}