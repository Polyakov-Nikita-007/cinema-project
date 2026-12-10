import { Link, useLocation } from 'react-router-dom';

/**
 * Универсальная страница для отображения ошибок.
 * @param {Object} props
 * @param {string} [props.fallback] - Сообщение об ошибке по умолчанию,
 *  если не передано через state.
 * @returns {JSX.Element}
 */
export default function ErrorPage({ fallback }) {
    const location = useLocation();
    const state = location.state || {};

    const message = state.message || fallback || 'Произошла неизвестная ошибка';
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