import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const isAdmin = localStorage.getItem('isAdmin') === 'true';

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('isAdmin');
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="container navbar-content">
                <Link to="/" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>

                </Link>
                <div className="nav-links">
                    {token ? (
                        <>
                            <Link to="/">Созданные заявки</Link>
                            <Link to="/create">Создать заявку</Link>
                            {isAdmin && <Link to="/admin">Админ панель</Link>}
                            <button onClick={handleLogout} className="btn" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                                Выйти
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">Вход</Link>
                            <Link to="/register">Регистрация</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
