import { createContext, useState, useContext } from 'react';

const API = createContext(null);

/**
 * Провайдер контекста аутентификации.
 * Хранит данные пользователя в localStorage и синхронизирует их с состоянием.
 * 
 * @param {Object} props - Пропсы компонента.
 * @param {import('react').ReactNode} props.children - 
 * Дочерние компоненты (роутер, страницы и т.д.).
 * @returns {JSX.Element} Компонент-провайдер.
 */
export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('user');
        return saved ? JSON.parse(saved) : null;
    });

    /**
     * Авторизует пользователя и сохраняет данные в localStorage.
     * @param {Object} userData - 
     * Данные пользователя (id, email, role, avatarUrl и т.д.)
     */
    const login = (userData) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    /** Разлогинивает пользователя и очищает localStorage. */
    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    /**
     * Обновляет данные текущего пользователя (например, после смены аватара).
     * @param {Object} userData - Обновленные данные пользователя.
     */
    const updateUser = (userData) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    return (
        <API.Provider value={{ user, login, logout, updateUser }}>
            {children}
        </API.Provider>
    );
}

/** Хук для доступа к контексту аутентификации. */
export const useAuth = () => useContext(API);

/** 
 * Проверяет, является ли пользователь администратором. 
 * @param {Object|null} u - Объект пользователя.
 * @returns {boolean}
 */
export const isAdmin = (u) => !!u 
        && (u.role === 'ADMIN' || u.role === 'ROOT_ADMIN');

/** 
 * Проверяет, является ли пользователь главным администратором (ROOT). 
 * @param {Object|null} u - Объект пользователя.
 * @returns {boolean}
 */
export const isRootAdmin = (u) => !!u && u.role === 'ROOT_ADMIN';