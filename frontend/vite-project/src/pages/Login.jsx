import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';
const Login = () => {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [serverError, setServerError] = useState('');
    const navigate = useNavigate();

    const onSubmit = async (data) => {
        try {
            const response = await api.post('/auth/login', data);
            localStorage.setItem('token', response.data.access_token);
            localStorage.setItem('isAdmin', response.data.is_admin);
            navigate(response.data.is_admin ? '/admin' : '/');
        } catch (err) {
            setServerError(err.response?.data?.detail || 'Ошибка авторизации');
        }
    };

    return (
        <div>
            <h2 style={{ textAlign: 'center', margin: '1rem 0' }}>Добро пожаловать</h2>

            <div className="card" style={{ maxWidth: '400px', margin: '2rem auto' }}>
                <h3 style={{ textAlign: 'center' }}>Авторизация</h3>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="form-group">
                        <label className="form-label">Логин</label>
                        <input
                            className="form-control"
                            {...register('username', { required: 'Введите логин' })}
                        />
                        {errors.username && <p className="error-text">{errors.username.message}</p>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Пароль</label>
                        <input
                            type="password"
                            className="form-control"
                            {...register('password', { required: 'Введите пароль' })}
                        />
                        {errors.password && <p className="error-text">{errors.password.message}</p>}
                    </div>

                    {serverError && <p className="error-text" style={{ textAlign: 'center' }}>{serverError}</p>}

                    <button type="submit" className="btn" style={{ width: '100%' }}>Войти</button>
                </form>
                <p style={{ textAlign: 'center', marginTop: '1rem' }}>
                    Нет аккаунта? <Link to="/register">Зарегистрируйтесь</Link>
                </p>
            </div>
        </div >
    );
};

export default Login;
