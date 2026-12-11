import { Link, useLocation } from 'react-router-dom';

/**
 * Универсальная страница для отображения ошибок.
 * @param {Object} props
 * @param {string} [props.fallback] - Сообщение об ошибке по умолчанию,
 *  если не передано через state.
 * @returns {JSX.Element}
 */
export default function ErrorPage({ fallback }) {
        
    /** @type {Object} Объект локации для получения состояния. */
    const location = useLocation();
    
    /** @type {Object} Состояние, переданное при навигации. */
    const state = location.state || {};

    /** @type {string} Текст сообщения об ошибке. */
    const message = state.message || fallback || 'Произошла неизвестная ошибка';
    
    /** @type {number} Код ошибки. */
    const code = state.code || 404;

    return (
        <div className="error-page">
            <div className="icon">⚠</div>
            <h1 style={{ color: 'var(--red)' }}>Ошибка {code}</h1>
            <p>{message}</p>
            <Link to="/" className="btn">На главную</Link>
        </div>
    );
}