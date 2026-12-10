import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../api/API';
import { uploadFile } from '../api/upload';

/**
 * Страница входа и регистрации пользователя.
 * Переключается между режимами "Вход" и "Регистрация".
 * @returns {JSX.Element}
 */
export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ 
        email: '',
        password: '', 
        name: '' });
    const [avatarUrl, setAvatarUrl] = useState('');
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    /** Загружает аватар для нового пользователя. */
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

    /** Отправляет данные для входа или регистрации. */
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
                    navigate('/banned', { 
                        state: { message: errorData.message } });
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
            {error && <div className="alert alert-error">{error}</div>}
            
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
                
                <input type="password" placeholder="Пароль" required
                    onChange={e => setFormData({ ...formData, 
                        password: e.target.value })} />
                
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