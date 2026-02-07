import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

const CreateOrder = () => {
    const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
        defaultValues: {
            service_type: '',
            other_service: '',
            is_other_service: false
        }
    });
    const navigate = useNavigate();
    const isOtherService = watch('is_other_service');

    const onSubmit = async (data) => {
        try {
            // Prepare final data for backend
            const payload = {
                address: data.address,
                contacts: data.contacts,
                date: data.date,
                pay: data.pay,
                service_type: data.is_other_service ? data.other_service : data.service_type
            };

            if (!payload.service_type) {
                alert('Пожалуйста, укажите вид услуги');
                return;
            }

            await api.post('/statements/', payload);
            navigate('/');
        } catch (err) {
            alert('Не удалось создать заказ: ' + (err.response?.data?.detail || 'Ошибка сервера'));
        }
    };

    return (
        <div className="card" style={{ maxWidth: '600px', margin: '2rem auto' }}>
            <h3>Новый заказ</h3>
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="form-group">
                    <label className="form-label">Адрес</label>
                    <input
                        className="form-control"
                        placeholder="г. Москва, ул. Пушкинская, д. 1"
                        {...register('address', { required: 'Введите адрес' })}
                    />
                    {errors.address && <p className="error-text">{errors.address.message}</p>}
                </div>

                <div className="form-group">
                    <label className="form-label">Контактные данные</label>
                    <input
                        className="form-control"
                        placeholder="+7(XXX)-XXX-XX-XX"
                        {...register('contacts', { required: 'Введите контактные данные' })}
                    />
                    {errors.contacts && <p className="error-text">{errors.contacts.message}</p>}
                </div>

                <div className="form-group">
                    <label className="form-label">Вид услуги</label>
                    <select
                        className="form-control"
                        disabled={isOtherService}
                        {...register('service_type', { required: !isOtherService && 'Выберите вид услуги' })}
                    >
                        <option value="">Выберите из списка...</option>
                        <option value="Общий клининг">Общий клининг</option>
                        <option value="Генеральная уборка">Генеральная уборка</option>
                        <option value="Послестроительная уборка">Послестроительная уборка</option>
                        <option value="Химчистка ковров и мебели">Химчистка ковров и мебели</option>
                    </select>
                    {errors.service_type && !isOtherService && <p className="error-text">{errors.service_type.message}</p>}
                </div>

                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                        type="checkbox"
                        id="is_other_service"
                        {...register('is_other_service')}
                        onChange={(e) => {
                            const checked = e.target.checked;
                            setValue('is_other_service', checked);
                            if (checked) setValue('service_type', '');
                        }}
                    />
                    <label htmlFor="is_other_service">Иная услуга</label>
                </div>

                {isOtherService && (
                    <div className="form-group">
                        <label className="form-label">Описание необходимой услуги</label>
                        <textarea
                            className="form-control"
                            rows="3"
                            placeholder="Опишите услугу..."
                            {...register('other_service', { required: 'Опишите необходимую услугу' })}
                        />
                        {errors.other_service && <p className="error-text">{errors.other_service.message}</p>}
                    </div>
                )}

                <div className="form-group">
                    <label className="form-label">Желаемая дата и время</label>
                    <input
                        type="datetime-local"
                        className="form-control"
                        {...register('date', { required: 'Выберите дату и время' })}
                    />
                    {errors.date && <p className="error-text">{errors.date.message}</p>}
                </div>

                <div className="form-group">
                    <label className="form-label">Тип оплаты</label>
                    <select
                        className="form-control"
                        {...register('pay', { required: 'Выберите тип оплаты' })}
                    >
                        <option value="">Выберите тип оплаты...</option>
                        <option value="Наличные">Наличные</option>
                        <option value="Банковская карта">Банковская карта</option>
                    </select>
                    {errors.pay && <p className="error-text">{errors.pay.message}</p>}
                </div>

                <button type="submit" className="btn" style={{ width: '100%', marginTop: '1rem' }}>
                    Отправить заявку
                </button>
            </form>
        </div>
    );
};

export default CreateOrder;
