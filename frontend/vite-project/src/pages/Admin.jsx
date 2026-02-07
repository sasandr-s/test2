import React, { useEffect, useState } from 'react';
import api from '../api/axios';

const Admin = () => {
    const [orders, setOrders] = useState([]);
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await api.get('/statements/admin/all');
            setOrders(response.data);
        } catch (err) {
            console.error(err);
        }
    };

    const updateStatus = async (id, newStatus) => {
        let reason = null;
        if (newStatus === 'отменено') {
            reason = prompt('Укажите причину отмены:');
            if (reason === null) return;
            if (reason.trim() === '') {
                alert('Причина отмены обязательна');
                return;
            }
        }

        try {
            await api.patch(`/statements/admin/${id}`, {
                status: newStatus,
                cancellation_reason: reason
            });
            fetchOrders();
        } catch (err) {
            alert('Не удалось обновить статус: ' + (err.response?.data?.detail || 'Неизвестная ошибка'));
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'выполнено': return 'green';
            case 'отменено': return 'red';
            case 'в работе': return 'orange';
            default: return 'blue';
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const [date, time] = dateStr.split('T');
        if (!date || !time) return dateStr;
        const [y, m, d] = date.split('-');
        return `${d}.${m}.${y} ${time}`;
    };

    // Filtering logic
    const filteredOrders = orders.filter(o => {
        const matchesStatus = filter === 'all' || o.status === filter;
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch =
            o.user_full_name?.toLowerCase().includes(searchLower) ||
            o.user_phone?.includes(searchTerm) ||
            o.contacts?.includes(searchTerm) ||
            o.address?.toLowerCase().includes(searchLower);

        return matchesStatus && matchesSearch;
    });

    // Pagination logic
    const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
        window.scrollTo(0, 0);
    };

    return (
        <div>
            <h2>Панель администратора</h2>

            <div className="card" style={{ marginBottom: '1rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
                <div>
                    <strong>Фильтр:</strong>
                    <select className="form-control" style={{ width: 'auto', marginLeft: '0.5rem' }} value={filter} onChange={(e) => { setFilter(e.target.value); setCurrentPage(1); }}>
                        <option value="all">Все статусы</option>
                        <option value="новая заявка">Новые</option>
                        <option value="в работе">В работе</option>
                        <option value="выполнено">Выполнено</option>
                        <option value="отменено">Отменено</option>
                    </select>
                </div>
                <div style={{ flex: 1, minWidth: '200px' }}>
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Поиск по ФИО, телефону или адресу..."
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                    />
                </div>
            </div>

            <div style={{ display: 'grid', gap: '1rem' }}>
                {currentItems.length === 0 ? (
                    <p>Ничего не найдено.</p>
                ) : (
                    currentItems.map((o) => (
                        <div key={o.id} className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <h3>{o.service_type}</h3>
                                <span style={{
                                    color: getStatusColor(o.status),
                                    fontWeight: 'bold'
                                }}>
                                    {o.status}
                                </span>
                            </div>
                            <p><strong>Заявитель:</strong> {o.user_full_name}</p>
                            <p><strong>Телефон (аккаунт):</strong> {o.user_phone}</p>
                            <p><strong>Контактные данные (в заказе):</strong> {o.contacts}</p>
                            <p><strong>Адрес:</strong> {o.address}</p>
                            <p><strong>Дата:</strong> {formatDate(o.date)}</p>
                            <p><strong>Оплата:</strong> {o.pay}</p>
                            {o.cancellation_reason && (
                                <p style={{ color: 'red' }}><strong>Причина отмены:</strong> {o.cancellation_reason}</p>
                            )}

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                                <button
                                    className="btn"
                                    style={{ backgroundColor: 'blue' }}
                                    onClick={() => updateStatus(o.id, 'в работе')}
                                >
                                    В работе
                                </button>
                                <button
                                    className="btn"
                                    style={{ backgroundColor: 'green' }}
                                    onClick={() => updateStatus(o.id, 'выполнено')}
                                >
                                    Выполнено
                                </button>
                                <button
                                    className="btn"
                                    style={{ backgroundColor: 'red' }}
                                    onClick={() => updateStatus(o.id, 'отменено')}
                                >
                                    Отменить
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem', marginBottom: '2rem' }}>
                    <button
                        className="btn"
                        disabled={currentPage === 1}
                        onClick={() => handlePageChange(currentPage - 1)}
                        style={{ opacity: currentPage === 1 ? 0.5 : 1 }}
                    >
                        &laquo;
                    </button>
                    {[...Array(totalPages)].map((_, i) => (
                        <button
                            key={i + 1}
                            className="btn"
                            onClick={() => handlePageChange(i + 1)}
                            style={{
                                backgroundColor: currentPage === i + 1 ? 'var(--primary-hover)' : '#ccc',
                                color: '#fff'
                            }}
                        >
                            {i + 1}
                        </button>
                    ))}
                    <button
                        className="btn"
                        disabled={currentPage === totalPages}
                        onClick={() => handlePageChange(currentPage + 1)}
                        style={{ opacity: currentPage === totalPages ? 0.5 : 1 }}
                    >
                        &raquo;
                    </button>
                </div>
            )}
        </div>
    );
};

export default Admin;
