import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../api/API.jsx';
import { uploadFile } from '../api/upload';

/**
 * Личный кабинет пользователя.
 * Позволяет менять аватар, имя, email, пароль 
 * и просматривать историю входов (сеансы).
 * @returns {JSX.Element|null}
 */
export default function Cabinet() {
        
    /** @type {Object} Контекст авторизации. */
    const { user, updateUser } = useAuth();
    /** @type {Function} Функция навигации. */
    const navigate = useNavigate();
    
    /** @type {[boolean, Function]} Флаг видимости пароля. */
    const [showPassword, setShowPassword] = useState(false);
    
    /** @type {[Object, Function]} Данные формы профиля. */
    const [form, setForm] = useState({ 
        name: '', 
        email: '', 
        password: '', 
        confirmPassword: '' 
    });
    
    /** @type {[string, Function]} URL текущего аватара. */
    const [avatarUrl, setAvatarUrl] = useState('');
    
    /** @type {[boolean, Function]} Флаг процесса загрузки аватара. */
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    
    /** @type {[Array<Object>, Function]} Список сеансов (история входов). */
    const [sessions, setSessions] = useState([]);
    
    /** @type {[Object|null, Function]} Сообщение об успехе или ошибке. */
    const [message, setMessage] = useState(null);
    
    /** @type {[boolean, Function]} Флаг процесса сохранения данных. */
    const [saving, setSaving] = useState(false);
    
    /** @type {[boolean, Function]} Флаг отображения всех сеансов. */
    const [showAllSessions, setShowAllSessions] = useState(false);

    /** Загружает данные пользователя и историю сеансов. */
    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        setForm(f => ({ ...f, name: user.name || 
                    '', email: user.email || '' }));
        setAvatarUrl(user.avatarUrl || '');
        fetch(`/api/sessions/user/${user.id}`, 
        { headers: { 'X-User-Id': String(user.id) } })
            .then(r => r.ok ? r.json() : [])
            .then(setSessions)
            .catch(() => {});
    }, [user, navigate]);

    if (!user) return null;

    /**
     * Загружает аватар пользователя.
     * @param {React.ChangeEvent<HTMLInputElement>} e
     */
    const handleAvatar = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingAvatar(true);
        try {
            const { url } = await uploadFile(file, 'avas');
            setAvatarUrl(url);
        } catch (err) { setMessage({ type: 'error', text: err.message }); }
        finally { setUploadingAvatar(false); }
    };

    /** Сохраняет изменения профиля пользователя. */
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);
        if (form.password && form.password !== form.confirmPassword) {
            setMessage({ type: 'error', text: 'Пароли не совпадают' });
            return;
        }
        const payload = { name: form.name, email: form.email, avatarUrl };
        if (form.password) payload.password = form.password;

        setSaving(true);
        try {
            const res = await fetch(`/api/users/${user.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 
                    'X-User-Id': String(user.id) },
                body: JSON.stringify(payload),
            });
            if (!res.ok) {
                const err = await res.json().catch(() => null);
                throw new Error(err?.message || 'Не удалось сохранить');
            }
            const updated = await res.json();
            updateUser({ ...user, ...updated });
            setForm(f => ({ ...f, password: '', confirmPassword: '' }));
            setMessage({ type: 'success', text: 'Данные обновлены' });
        } catch (err) { setMessage({ type: 'error', text: err.message }); }
        finally { setSaving(false); }
    };

    const displayedSessions = showAllSessions ? sessions : sessions.slice(0, 5);

    return (
        <div style={{ maxWidth: '640px', margin: '0 auto' }}>
            <h1>Личный кабинет</h1>
            {user.role && user.role !== 'USER' && (
                <p className="text-muted mb-20">
                    Роль: <span className={`role-tag ${user.role}`}>
                    {user.role}</span>
                </p>
            )}
            {message && <div className={`alert alert-${message.type}`}>
            {message.text}</div>}

            <form onSubmit={handleSubmit} 
            className="form-panel flex-col gap-10">
                <div className="flex-center gap-20" style={{ 
                    justifyContent: 'flex-start' }}>
                    {avatarUrl
                        ? <img src={avatarUrl} className="avatar-preview" 
                        alt="Avatar" />
                        : <div className="avatar-preview avatar-fallback" 
                        style={{ fontSize: '1.8rem', fontWeight: 800 }}>
                            {(user.name || user.email || '?')[0].toUpperCase()}
                          </div>
                    }
                    <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                        {uploadingAvatar ? 'Загрузка...' : 'Загрузить аватар'}
                        <input type="file" accept="image/*" 
                        hidden onChange={handleAvatar} 
                        disabled={uploadingAvatar} />
                    </label>
                </div>

                <label className="flex-col gap-10 mt-20">
                    <span className="text-muted">Имя</span>
                    <input name="name" value={form.name} onChange={e => 
                    setForm({ ...form, name: e.target.value })} />
                </label>
                
                <label className="flex-col gap-10">
                    <span className="text-muted">Email</span>
                    <input name="email" type="email" value={form.email} 
                    onChange={e => setForm({ ...form, 
                        email: e.target.value.toLowerCase() })} required />
                </label>
                
                <label className="flex-col gap-10">
                    <span className="text-muted">Новый пароль</span>
                    <input name="password" type="password" placeholder="••••••••"
                           value={form.password} onChange={e => 
                           setForm({ ...form, password: e.target.value })} />
                </label>
                
                <label className="flex-col gap-10">
                    <span className="text-muted">Подтвердите пароль</span>
                    <input name="confirmPassword" type="password" 
                    placeholder="••••••••"
                           value={form.confirmPassword} 
                           onChange={e => setForm({ 
                               ...form, 
                               confirmPassword: e.target.value })} />
                </label>
                
                <button type="submit" disabled={saving} className="mt-20">
                    {saving ? 'Сохранение...' : 'Сохранить изменения'}
                </button>
            </form>

            <h2 className="mt-20">
                Мои сеансы <span className="text-muted" 
                style={{ fontSize: '0.9rem', 
                    fontWeight: 400 }}>({sessions.length})</span>
            </h2>
            
            {sessions.length === 0 ? (
                <p className="text-muted">Пока нет записей о сеансах.</p>
            ) : (
                <>
                    <div className="session-list mt-20">
                        {displayedSessions.map((s, index) => (
                            <div key={s.id} className="session-item">
                                <span className="session-id">Вход #
                                {sessions.length - index}</span>
                                <span className="session-time">
                                {new Date(s.loginTime).
                                        toLocaleString('ru-RU')}</span>
                            </div>
                        ))}
                    </div>
                    
                    {sessions.length > 5 && (
                        <button 
                            className="btn-toggle w-100" 
                            onClick={() => setShowAllSessions(!showAllSessions)}
                        >
                            {showAllSessions ? 'Скрыть' : 
                                    `Показать все (еще ${sessions.length - 5})`}
                        </button>
                    )}
                </>
            )}
        </div>
    );
}