import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, isAdmin, isRootAdmin } from '../api/API.jsx';
import { uploadFile } from '../api/upload';

/**
 * Панель администратора для управления пользователями.
 * Позволяет создавать, редактировать, банить и удалять пользователей.
 * @returns {JSX.Element|null}
 */
export default function AdminPanel() {
        
    /** @type {Object} Контекст авторизации, 
     * содержит текущего пользователя и функцию logout. */
    const { user, logout } = useAuth();
    /** @type {Function} Функция для навигации по приложению. */
    const navigate = useNavigate();

    /** @type {[Array<Object>, Function]} Список всех пользователей. */
    const [users, setUsers] = useState([]);
    
    /** @type {[number|null, Function]} ID пользователя,
     *  находящегося в режиме редактирования. */
    const [editingId, setEditingId] = useState(null);
    
    /** @type {[Object, Function]} Данные редактируемого пользователя. */
    const [editData, setEditData] = useState({ 
        name: '', 
        email: '', 
        role: 'USER', 
        avatarUrl: '', 
        isBanned: false, 
        password: '' 
    });

    /** @type {[Object|null, Function]} 
     * Данные всплывающего уведомления (сообщение и тип). */
    const [toast, setToast] = useState(null);
    
    /** @type {[boolean, Function]} 
     * Флаг отображения формы создания нового пользователя. */
    const [showCreate, setShowCreate] = useState(false);
    
    /** @type {[Object, Function]} Данные для создания нового пользователя. */
    const [newUser, setNewUser] = useState({ 
        name: '', email: '', password: '', role: 'USER', avatarUrl: '' 
    });
    
    /** @type {[boolean, Function]} Флаг процесса загрузки аватара. */
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    
    /** @type {[number|null, Function]} ID пользователя, 
     * ожидающего подтверждения удаления. */
    const [deletingId, setDeletingId] = useState(null);

    /** @type {Object} Заголовки для запросов, 
     * включая ID текущего пользователя. */
    const authHeaders = {
        'Content-Type': 'application/json',
        'X-User-Id': String(user?.id ?? ''),
    };

    /**
     * Показывает всплывающее уведомление на 3 секунды.
     * @param {string} message - Текст сообщения.
     * @param {'success'|'error'} [type='success'] - Тип уведомления.
     */
    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    /** Загружает список всех пользователей с сервера. */
    const fetchUsers = () => {
        fetch('/api/users', { headers: authHeaders })
            .then(async res => {
                if (!res.ok) 
                    throw new Error('Не удалось загрузить пользователей');
                return res.json();
            })
            .then(setUsers)
            .catch(err => showToast(err.message, 'error'));
    };

    /** Проверяет права доступа и 
     * загружает список пользователей при монтировании. */
    useEffect(() => {
        if (!isAdmin(user)) {
            navigate('/error', { state: { 
                    message: 'Доступ к админ-панели запрещён', code: 403 }, 
                replace: true });
            return;
        }
        fetchUsers();
    }, [user, navigate]);

    if (!isAdmin(user)) return null;

    /** @type {Array<string>} Доступные роли для выбора
     *  в зависимости от прав текущего пользователя. */
    const availableRoles = isRootAdmin(user)
        ? ['USER', 'MODERATOR', 'ADMIN']
        : ['USER', 'MODERATOR'];

    /**
     * Загружает аватар для нового пользователя.
     * @param {React.ChangeEvent<HTMLInputElement>} e
     */
    const handleCreateAvatar = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingAvatar(true);
        try {
            const { url } = await uploadFile(file, 'avas');
            setNewUser(u => ({ ...u, avatarUrl: url }));
        } catch (err) { showToast(err.message, 'error'); }
        finally { setUploadingAvatar(false); }
    };

    /** Создает нового пользователя. */
    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/users', {
                method: 'POST', 
                headers: authHeaders, 
                body: JSON.stringify(newUser),
            });
            if (!res.ok) throw new Error((await res.json().catch(() => 
            null))?.message || 'Ошибка создания');
            setNewUser({ 
                name: '', 
                email: '',
                password: '', 
                role: 'USER', 
                avatarUrl: '' });
            setShowCreate(false);
            fetchUsers();
            showToast('Пользователь успешно создан!', 'success');
        } catch (err) { showToast(err.message, 'error'); }
    };

    /**
     * Включает режим редактирования для выбранного пользователя.
     * @param {Object} u - Объект пользователя.
     */
    const startEdit = (u) => {
        if (!isRootAdmin(user) && isRootAdmin(u)) {
            showToast('Вам запрещено редактировать ROOT ADMIN.', 'error');
            return;
        }
        setEditingId(u.id);
        setEditData({ 
            name: u.name || '', 
            email: u.email || '', 
            role: u.role || 'USER', 
            avatarUrl: u.avatarUrl || '', 
            isBanned: u.isBanned || false,
            password: '' 
        });
    };

    const cancelEdit = () => setEditingId(null);

    /**
     * Загружает новый аватар при редактировании.
     * @param {React.ChangeEvent<HTMLInputElement>} e
     */
    const handleEditAvatar = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingAvatar(true);
        try {
            const { url } = await uploadFile(file, 'avas');
            setEditData(d => ({ ...d, avatarUrl: url }));
        } catch (err) { showToast(err.message, 'error'); }
        finally { setUploadingAvatar(false); }
    };

    /**
     * Сохраняет изменения отредактированного пользователя.
     * @param {number|string} id - ID пользователя.
     */
    const saveEdit = async (id) => {
        try {
            const res = await fetch(`/api/users/${id}`, {
                method: 'PUT', 
                headers: authHeaders, 
                body: JSON.stringify(editData),
            });
            if (!res.ok) throw new Error((await res.json().catch(() => 
            null))?.message || 'Ошибка сохранения');
            cancelEdit();
            fetchUsers();
            showToast('Данные сохранены!', 'success');
        } catch (err) { 
            showToast(err.message, 'error'); 
        }
    };

    /**
     * Удаляет пользователя (с логикой двойного клика).
     * @param {Object} u - Объект пользователя.
     */
    const deleteUser = (u) => {
        if (isRootAdmin(u)) {
            showToast('Нельзя удалить ROOT ADMIN.', 'error');
            return;
        }

        if (u.role === 'ADMIN' && !isRootAdmin(user) && u.id !== user.id) {
            showToast
            ('Удалять других администраторов может только ROOT ADMIN.','error');
            return;
        }

        if (deletingId === u.id) {
            fetch(`/api/users/${u.id}`, { 
                method: 'DELETE', 
                headers: authHeaders })
                .then(async res => {
                    if (!res.ok) 
                        throw new Error((await res.json().catch(() => 
                        null))?.message || 'Ошибка удаления');
                    
                    if (u.id === user.id) {
                        logout();
                        navigate('/login');
                        return;
                    }

                    fetchUsers();
                    setDeletingId(null);
                    showToast('Пользователь удален', 'success');
                })
                .catch(err => showToast(err.message, 'error'));
        } else {
            setDeletingId(u.id);
            setTimeout(() => setDeletingId(null), 3000);
        }
    };

    /**
     * Переключает статус бана пользователя.
     * @param {Object} u - Объект пользователя.
     */
    const toggleBan = (u) => {
        if (u.id === user.id) {
            showToast('Вы не можете забанить самого себя!', 'error');
            return;
        }
        
        if (isRootAdmin(u)) {
            showToast('ROOT ADMIN нельзя забанить!', 'error');
            return;
        }

        const newStatus = !u.isBanned;

        fetch(`/api/users/${u.id}`, {
            method: 'PUT',
            headers: authHeaders,
            body: JSON.stringify({ 
                role: u.role,
                isBanned: newStatus 
            })
        }).then(async (res) => {
            if (!res.ok) {
                const err = await res.json().catch(() => null);
                throw new Error(err?.message || 'Ошибка сервера при бане');
            }
            return res.json();
        }).then(() => {
            fetchUsers();
            showToast(newStatus ? 'Пользователь забанен' :
                    'Пользователь разбанен', 'success');
        }).catch((err) => {
            showToast(err.message, 'error');
        });
    };

    const requesterIsRoot = isRootAdmin(user);

    return (
        <div>
            <div className="flex-between mb-20">
                <h1>Управление пользователями</h1>
                <div className="flex-center gap-10">
                    <span className="text-muted">Всего: {users.length}</span>
                    <button onClick={() => setShowCreate(!showCreate)}>
                    {showCreate ? 'Отменить' : '+ Создать'}</button>
                </div>
            </div>

            {showCreate && (
                <form onSubmit={handleCreateSubmit} 
                className="form-panel flex-col gap-10 mb-20">
                    <div className="flex-center gap-10">
                        {newUser.avatarUrl ? <img src={newUser.avatarUrl} 
                        className="avatar-preview" alt="ava" /> : 
                                <div className="avatar-preview avatar-fallback">
                        ?</div>}
                        <label className="btn btn-outline btn-sm">
                            {uploadingAvatar ? 'Загрузка...' : 'Аватар'}
                            <input type="file" accept="image/*" hidden 
                            onChange={handleCreateAvatar} 
                            disabled={uploadingAvatar} />
                        </label>
                    </div>
                    <div className="form-grid">
                        <input placeholder="Имя" 
                        value={newUser.name} 
                        onChange={e => setNewUser({ ...newUser, 
                            name: e.target.value })} />
                        <input type="email" placeholder="Email" 
                        required value={newUser.email} 
                        onChange={e => setNewUser({ ...newUser, 
                            email: e.target.value.toLowerCase() })} />
                        <input type="password" 
                        placeholder="Пароль (по умолч. changeme123)" 
                        value={newUser.password} 
                        onChange={e => setNewUser({ ...newUser, 
                            password: e.target.value })} />
                        <select value={newUser.role} onChange=
                        {e => setNewUser({ ...newUser, 
                            role: e.target.value })}>
                            {availableRoles.map(r => <option key={r} 
                            value={r}>{r}</option>)}
                        </select>
                    </div>
                    <button type="submit" className="mt-20" 
                    style={{ alignSelf: 'flex-start' }}>Создать</button>
                </form>
            )}

            {toast && (
                <div className={`alert alert-${toast.type ===
                'error' ? 'error' : 'success'}`} 
                style={{ textAlign: 'center', fontWeight: 'bold' }}>
                    {toast.message}
                </div>
            )}

            <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Аватар</th>
                            <th>Пользователь</th>
                            <th>Роль</th>
                            <th>Статус</th>
                            <th style={{ textAlign: 'right' }}>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => {
                            const isEditing = editingId === u.id;
                            const targetIsRoot = isRootAdmin(u);
                            const isSelf = u.id === user.id;

                            return (
                                <tr key={u.id} style={{ opacity: u.isBanned 
                                    ? 0.6 : 1 }}>
                                    <td>
                                        {isEditing ? (
                                            <div className="flex-center gap-10">
                                                {editData.avatarUrl ? 
                                                <img src={editData.avatarUrl} 
                                                className="avatar-img" 
                                                alt="ava" /> : 
                                                        <div 
                                                className=
                                                "avatar-img avatar-fallback">
                                                ?
                                                </div>}
                                                <label className=
                                                "btn-sm btn-blue" 
                                                style={{ 
                                                    cursor: 'pointer', 
                                                    padding: '4px 8px' }}>
                                                    <input type="file" 
                                                    accept="image/*" 
                                                    hidden 
                                                    onChange=
                                                    {handleEditAvatar}/>
                                                    Изм.
                                                </label>
                                            </div>
                                        ) : (
                                            u.avatarUrl ? 
                                    <img src={u.avatarUrl} 
                                    className="avatar-img" 
                                    alt="ava" /> : 
                                            <div 
                                            className=
                                            "avatar-img avatar-fallback">
                                            ?
                                            </div>
                                        )}
                                    </td>
                                    <td>
                                        {isEditing ? (
                                            <div className="flex-col gap-10">
                                                <input value={editData.name} 
                                                onChange={e => setEditData({ 
                                                    ...editData, 
                                                    name: e.target.value })} 
                                                placeholder="Имя" />
                                                <input type="email" 
                                                value={editData.email} 
                                                onChange={e => setEditData({ 
                                                    ...editData, 
                                                    email: e.target.value.
                                                            toLowerCase() })} 
                                                placeholder="Email" />
                                                <input 
                                                    type="password" 
                                                    value={editData.password} 
                                                    onChange={e => 
                                                    setEditData({ ...editData, 
                                                        password: e.target.
                                                                value })} 
                                                    placeholder
                                                    ="Новый пароль 
                                                    (оставьте пустым)" 
                                                    style={{ fontSize: '12px', 
                                                        padding: '6px 10px' }}
                                                />
                                            </div>
                                        ) : (
                                            <div>
                                                <div style={{ 
                                                    fontWeight: 'bold' }}>
                                                {u.name || '—'}</div>
                                                <div className="text-muted">
                                                {u.email}</div>
                                            </div>
                                        )}
                                    </td>
                                    <td>
                                        {isEditing ? (
                                            <select 
                                                value={editData.role} 
                                                onChange={e => setEditData({ 
                                                    ...editData, 
                                                    role: e.target.value })} 
                                                disabled={targetIsRoot}
                                            >
                                                {availableRoles.map(r => (
                                                    <option key={r} value={r}>
                                                        {r}
                                                    </option>
                                                ))}
                                                {targetIsRoot && 
                                                        <option 
                                                            value="ROOT_ADMIN">
                                                            ROOT_ADMIN
                                                        </option>}
                                            </select>
                                        ) : (
                                            <span className=
                                    {`role-tag 
                                    ${u.role || 'USER'}`}>
                                    {u.role || 'USER'}</span>
                                        )}
                                    </td>
                                    <td>
                                        {u.isBanned 
                                            ? <span className="role-tag" 
                                            style={{ background: 'var(--red)'}}>
                                            Забанен</span> 
                                            : <span className="role-tag" 
                                            style={{ 
                                                background: 'var(--bg-input)', 
                                                color: 'var(--text-muted)' }}>
                                            ОК</span>
                                        }
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div className="table-actions">
                                            {isEditing ? (
                                                <>
                                                    <button 
                                                    className="btn-sm btn-green" 
                                                    onClick={() => 
                                                    saveEdit(u.id)}>ОК</button>
                                                    <button 
                                                    className="btn-sm btn-dark" 
                                                    onClick={cancelEdit}>
                                                            Отмена
                                                            </button>
                                                </>
                                            ) : (
                                                <>
                                                    {!targetIsRoot && 
                                                            !isSelf && (
                                                        <button className=
                                                {`btn-sm ${u.isBanned ?
                                                'btn-green' : 'btn-dark'}`} 
                                                onClick={() => toggleBan(u)}>
                                                            {u.isBanned ? 
                                                            'Разбанить' :
                                                                    'Забанить'}
                                                        </button>
                                                    )}
                                                    
                                                    <button 
                                                    className="btn-sm btn-blue" 
                                                    onClick={() => 
                                                    startEdit(u)}>Ред.</button>
                                                    
                                                    <button 
                                                        className={
                                                        `btn-sm ${deletingId ===
                                                                u.id ?
                                                        'btn-red' : 
                                                                'btn-dark'}`} 
                                                        onClick={() => 
                                                        deleteUser(u)} 
                                                    >
                                                        {deletingId === 
                                                                u.id ? 
                                                        'Точно?' : 'Удал.'}
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}