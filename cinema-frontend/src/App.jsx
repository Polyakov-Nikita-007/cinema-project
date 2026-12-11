import { Routes, Route, Link, NavLink } from 'react-router-dom';
import { useRef } from 'react';
import { useAuth, isAdmin } from './api/API.jsx';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import Login from './pages/Login';
import News from './pages/News';
import NewsDetail from './pages/NewsDetail';
import Cabinet from './pages/Cabinet';
import AdminPanel from './pages/AdminPanel';
import ErrorPage from './pages/ErrorPage';
import BannedPage from './pages/BannedPage';
import UserListPage from './pages/UserListPage';
import MovieDetail from './pages/MovieDetail';
import './App.css';

/**
 * Корневой компонент приложения.
 * Содержит навигационную панель и маршрутизацию (React Router).
 * @returns {JSX.Element}
 */
function App() {
    const { user, logout } = useAuth();
    
    /** @type {React.MutableRefObject<HTMLAudioElement|null>} Ссылка на аудио-элемент */
    const audioRef = useRef(null);

    /**
     * Включает или ставит на паузу фоновую музыку.
     * @param {React.MouseEvent} e - Событие клика.
     */
    const playSound = (e) => {
        if (audioRef.current) {
            if (audioRef.current.paused) {
                audioRef.current.play().catch(err => console.log(err));
            } else {
                audioRef.current.pause();
            }
        }
    };
    
    return (
        <div>
            <nav className="navbar">
                <audio ref={audioRef} 
                src="/uploads/sound/madk1d-dinastiiaiaia.mp3" preload="auto" />
                <Link to="/" onClick={playSound} className="logo">DYNASTY</Link>

                <div className="nav-links">
                    <NavLink to="/" end>Главная</NavLink>
                    <NavLink to="/catalog">Каталог</NavLink>
                    <NavLink to="/news">Новости</NavLink>
                    {user && (
                        <>
                            <NavLink to="/watched">Просмотренные</NavLink>
                            <NavLink to="/watch-later">Смотреть позже</NavLink>
                            <NavLink to="/liked">Избранное</NavLink>
                        </>
                    )}
                    {!user && (
                        <>
                            <Link to="/login">Просмотренные</Link>
                            <Link to="/login">Смотреть позже</Link>
                            <Link to="/login">Избранное</Link>
                        </>
                    )}
                </div>

                <div className="user-info">
                    {user ? (
                        <>
                            <Link to="/cabinet" className="user-badge">
                                {user.avatarUrl
                                    ? <img src={user.avatarUrl} 
                                    className="avatar-img" alt="" />
                                    : <span className="avatar">{(user.name ||
                                            user.email ||
                                            '?')[0].toUpperCase()}</span>
                                }
                                {user.name || user.email}
                            </Link>
                            {isAdmin(user) && (
                                <Link to="/admin" 
                                className="btn btn-outline btn-sm">Админ</Link>
                            )}
                            <button onClick={logout} className="btn-sm">
                                    Выйти</button>
                        </>
                    ) : (
                        <Link to="/login" className="btn btn-sm">
                        Вход / Регистрация</Link>
                    )}
                </div>
            </nav>

            <div className="container">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/catalog" element={<Catalog />} />
                    <Route path="/news" element={<News />} />
                    <Route path="/news/:id" element={<NewsDetail />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/cabinet" element={<Cabinet />} />
                    <Route path="/admin" element={<AdminPanel />} />
                    <Route path="/error" element={<ErrorPage />} />
                    <Route path="/banned" element={<BannedPage />} />
                    <Route path="/movie/:id" element={<MovieDetail />} />
                    <Route path="/watched" element={<UserListPage type=
                            "WATCHED" />} />
                    <Route path="/watch-later" element={<UserListPage type=
                            "WATCH_LATER" />} />
                    <Route path="/liked" element={<UserListPage type=
                            "LIKED" />} />
                    
                    <Route path="*" element={<ErrorPage fallback=
                            "Страница не найдена" />} />
                </Routes>
            </div>
        </div>
    );
}
export default App;