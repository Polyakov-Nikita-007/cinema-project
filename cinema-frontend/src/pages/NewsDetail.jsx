import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

/**
 * Страница с подробным текстом новости.
 */
export default function NewsDetail() {
        
    /** @type {Object} Параметры URL (содержит ID новости). */
    const { id } = useParams();
    
    /** @type {Function} Функция навигации. */
    const navigate = useNavigate();

    /** @type {[Object|null, Function]} Данные новости. */
    const [item, setItem] = useState(null);
    
    /** @type {[boolean, Function]} Флаг загрузки. */
    const [loading, setLoading] = useState(true);
    
    /** @type {[string, Function]} Текст ошибки. */
    const [error, setError] = useState('');

    /** Загружает данные новости по ID. */
    useEffect(() => {
        fetch(`/api/news/${id}`)
            .then(res => {
                if (!res.ok) 
                    throw new Error('Новость не найдена или была удалена');
                return res.json();
            })
            .then(setItem)
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <p className="text-muted">Загрузка...</p>;

    if (error) {
        return (
            <div className="error-page">
                <div className="icon">📰</div>
                <h1>Новость недоступна</h1>
                <p>{error}</p>
                <button onClick={() => navigate('/news')}>
                        К списку новостей
                        </button>
            </div>
        );
    }

    return (
        <div>
            <Link to="/news" className="back-link">
                ← Назад к новостям
            </Link>

            <article className="news-detail mt-20">
                <h1>{item.title}</h1>
                {item.posterUrl && (
                    <img src={item.posterUrl} alt="" 
                    className="news-detail-img" />
                )}
                <span className="news-date">{item.date}</span>
                <div className="content">{item.content}</div>
            </article>
        </div>
    );
}