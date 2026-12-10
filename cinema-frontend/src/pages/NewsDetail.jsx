import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

/**
 * Страница с подробным текстом новости.
 */
export default function NewsDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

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