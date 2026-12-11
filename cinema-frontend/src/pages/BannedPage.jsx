import { useLocation, Link } from 'react-router-dom';

/**
 * Страница, отображаемая при попытке входа забаненным пользователем.
 * @returns {JSX.Element}
 */
export default function BannedPage() {
        
    /** @type {Object} Объект локации для получения состояния перехода. */
    const location = useLocation();
    
    /** @type {string} Сообщение о причине блокировки. */

    return (
        <div className="error-page" style={{ marginTop: '100px' }}>
            <div className="icon" style={{ fontSize: '5rem' }}>🚫</div>
            <h1 style={{ color: 'var(--red)' }}>Доступ заблокирован</h1>
            <p>{message}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                Если вы считаете, что это ошибка, свяжитесь с администрацией.
            </p>
            <Link to="/login" className="btn" style={{ marginTop: '20px' }}>
                    Вернуться на страницу входа</Link>
        </div>
    );
}