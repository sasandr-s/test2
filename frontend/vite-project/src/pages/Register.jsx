import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [serverError, setServerError] = useState('');
    const navigate = useNavigate();

    const onSubmit = async (data) => {
        try {
            await api.post('/auth/register', data);
            alert('Регистрация прошла успешно! Пожалуйста, войдите.');
            navigate('/login');
        } catch (err) {
            setServerError(err.response?.data?.detail || 'Ошибка регистрации');
        }
    };

    const handlePhoneChange = (e) => {
        let value = e.target.value.replace(/\D/g, ''); // Remove all non-digits
        if (value.startsWith('7')) value = value.slice(1); // Remove leading 7 if present
        value = value.slice(0, 10); // Limit to 10 digits

        let formatted = '+7';
        if (value.length > 0) formatted += `(${value.slice(0, 3)}`;
        if (value.length > 3) formatted += `)-${value.slice(3, 6)}`;
        if (value.length > 6) formatted += `-${value.slice(6, 8)}`;
        if (value.length > 8) formatted += `-${value.slice(8, 10)}`;

        e.target.value = formatted;
    };

    return (
        <div className="card" style={{ maxWidth: '500px', margin: '2rem auto' }}>
            <h3 style={{ textAlign: 'center' }}>Регистрация</h3>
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
                    <label className="form-label">Пароль (минимум 8 символов)</label>
                    <input
                        type="password"
                        className="form-control"
                        {...register('password', {
                            required: 'Введите пароль',
                            minLength: { value: 8, message: 'Минимум 8 символов' }
                        })}
                    />
                    {errors.password && <p className="error-text">{errors.password.message}</p>}
                </div>

                <div className="form-group">
                    <label className="form-label">ФИО (кириллица + пробелы)</label>
                    <input
                        className="form-control"
                        {...register('full_name', {
                            required: 'Введите ФИО',
                            pattern: { value: /^[а-яА-ЯёЁ\s]+$/, message: 'Только кириллица и пробелы' }
                        })}
                    />
                    {errors.full_name && <p className="error-text">{errors.full_name.message}</p>}
                </div>

                <div className="form-group">
                    <label className="form-label">Телефон</label>
                    <input
                        className="form-control"
                        placeholder="+7(XXX)-XXX-XX-XX"
                        {...register('phone', {
                            required: 'Введите телефон',
                            pattern: {
                                value: /^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/,
                                message: 'Нужно 10 цифр номера'
                            },
                            onChange: handlePhoneChange
                        })}
                    />
                    {errors.phone && <p className="error-text">{errors.phone.message}</p>}
                </div>

                <div className="form-group">
                    <label className="form-label">Email</label>
                    <input
                        type="email"
                        className="form-control"
                        {...register('email', { required: 'Введите Email' })}
                    />
                    {errors.email && <p className="error-text">{errors.email.message}</p>}
                </div>

                {serverError && <p className="error-text" style={{ textAlign: 'center' }}>{serverError}</p>}

                <button type="submit" className="btn" style={{ width: '100%' }}>Зарегистрироваться</button>
            </form>
            <p style={{ textAlign: 'center', marginTop: '1rem' }}>
                Есть аккаунт? <Link to="/login">Войти</Link>
            </p>
        </div>
    );
};

export default Register;
