import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../api/API';
import { uploadFile } from '../api/upload';

/**
 * Страница входа и регистрации пользователя.
 * Переключается между режимами "Вход" и "Регистрация".
 * @returns {JSX.Element}
 */
export default function Login() {
        
   /** @type {[boolean, Function]}\
    *  Флаг режима (true - вход, false - регистрация). */
    const [isLogin, setIsLogin] = useState(true);
    
    /** @type {[Object, Function]} Данные формы. */
    const [formData, setFormData] = useState({ 
        email: '',
        password: '', 
        name: '' 
    });
    
    /** @type {[string, Function]} URL загруженного аватара. */
    const [avatarUrl, setAvatarUrl] = useState('');
    
    /** @type {[boolean, Function]} Флаг загрузки аватара. */
    const [uploading, setUploading] = useState(false);
    
    /** @type {[boolean, Function]} Флаг видимости пароля. */
    const [showPassword, setShowPassword] = useState(false);
    
    /** @type {Object} Объект локации. */
    const location = useLocation();
    
    /** @type {[string, Function]} Текст ошибки. */
    const [error, setError] = useState(location.state?.message || '');

    /** @type {Object} Контекст авторизации. */
    const { login } = useAuth();
    
    /** @type {Function} Функция навигации. */
    const navigate = useNavigate();

    /** Очищает переданное сообщение об ошибке из истории браузера. */
    useEffect(() => {
        if (location.state?.message) {
            window.history.replaceState({}, document.title);
        }
    }, [location]);

    /**
     * Загружает аватар для нового пользователя.
     * @param {React.ChangeEvent<HTMLInputElement>} e
     */
    const handleAvatar = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const { url } = await uploadFile(file, 'avas');
            setAvatarUrl(url);
        } catch (err) { setError(err.message); }
        finally { setUploading(false); }
    };

    /**
     * Отправляет данные для входа или регистрации.
     * @param {React.FormEvent} e 
     */
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); 

        const url = isLogin ? '/api/auth/login' : '/api/auth/register';
        const payload = isLogin ? formData : { ...formData, avatarUrl };

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                if (errorData?.banned) {
                    navigate('/banned', { state: { 
                            message: errorData.message } });
                    return;
                }
                throw new Error(errorData?.message ||
                        "Ошибка при входе. Проверьте данные.");
            }

            const data = await response.json();
            login(data);
            navigate('/catalog');

        } catch (err) {
            console.error("Ошибка:", err);
            setError(err.message || "Не удалось подключиться к серверу");
        }
    };

    return (
        <div className="auth-container">
            <h2 className="mb-20">{isLogin ? 'Вход' : 'Регистрация'}</h2>
            
            {error && <div className="alert alert-error" style={{ 
                marginBottom: '15px' }}>{error}</div>}
            
            <form onSubmit={handleSubmit} className="flex-col gap-10">
                {!isLogin && (
                    <div className="flex-center gap-10">
                        {avatarUrl
                            ? <img src={avatarUrl} 
                            className="avatar-preview" alt="avatar" />
                            : <div className="avatar-preview avatar-fallback">
                            ?</div>
                        }
                        <label className="btn btn-outline btn-sm" 
                        style={{ cursor: 'pointer' }}>
                            {uploading ? 'Загрузка...' : 'Выбрать аватар'}
                            <input type="file" accept="image/*" 
                            hidden onChange={handleAvatar} 
                            disabled={uploading} />
                        </label>
                    </div>
                )}
                
                {!isLogin && (
                    <input type="text" placeholder="Ваше имя" required
                        onChange={e => setFormData({ ...formData,
                            name: e.target.value })} />
                )}
                
                <input type="email" placeholder="Email" required
                    onChange={e => setFormData({ ...formData, 
                        email: e.target.value.toLowerCase() })} />
                
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input 
                        type={showPassword ? "text" : "password"} 
                        placeholder="Пароль" 
                        required
                        style={{ width: '100%', paddingRight: '40px' }}
                        onChange={e => setFormData({ ...formData, 
                            password: e.target.value })} 
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                            position: 'absolute',
                            right: '12px',
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                            padding: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                        title={showPassword ? "Скрыть пароль" : "Показать пароль"}
                    >
                        {showPassword ? (
                            <svg width="20" height="20" viewBox="0 0 24 24" 
                            fill="none" stroke="currentColor" strokeWidth="2" 
                            strokeLinecap="round" strokeLinejoin="round">
                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                                <line x1="1" y1="1" x2="23" y2="23"></line>
                            </svg>
                        ) : (
                            <svg width="20" height="20" viewBox="0 0 24 24" 
                            fill="none" stroke="currentColor" strokeWidth="2" 
                            strokeLinecap="round" strokeLinejoin="round">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                <circle cx="12" cy="12" r="3"></circle>
                            </svg>
                        )}
                    </button>
                </div>   
                              
                <button type="submit" className="mt-20">
                    {isLogin ? 'Войти' : 'Зарегистрироваться'}
                </button>
            </form>
            
            <p onClick={() => setIsLogin(!isLogin)} className="auth-toggle">
                {isLogin ? 'Нет аккаунта? Зарегистрируйтесь' :
                        'Уже есть аккаунт? Войдите'}
            </p>
        </div>
    );
}