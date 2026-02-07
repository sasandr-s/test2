import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Link } from 'react-router-dom';
import Slider from '../components/Slider';

const Home = () => {
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await api.get('/statements/my');
            setOrders(response.data);
        } catch (err) {
            console.error(err);
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const [date, time] = dateStr.split('T');
        if (!date || !time) return dateStr;
        const [y, m, d] = date.split('-');
        return `${d}.${m}.${y} ${time}`;
    };

    return (
        <div>
            <Slider />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2>Мои заказы</h2>
                <Link to="/create" className="btn">Создать заказ</Link>
            </div>

            {orders.length === 0 ? (
                <p>Заказов пока нет.</p>
            ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {orders.map((o) => (
                        <div key={o.id} className="card">
                            <h3>{o.service_type}</h3>
                            <p><strong>Адрес:</strong> {o.address}</p>
                            <p><strong>Дата:</strong> {formatDate(o.date)}</p>
                            <p><strong>Оплата:</strong> {o.pay}</p>
                            {o.cancellation_reason && (
                                <p style={{ color: 'red' }}><strong>Причина отмены:</strong> {o.cancellation_reason}</p>
                            )}
                            <p>
                                <strong>Статус:</strong>
                                <span style={{
                                    color: o.status === 'выполнено' ? 'green' : o.status === 'отменено' ? 'red' : o.status === 'в работе' ? 'orange' : 'blue',
                                    fontWeight: 'bold',
                                    marginLeft: '0.5rem'
                                }}>
                                    {o.status}
                                </span>
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Home;
