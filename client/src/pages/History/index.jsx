import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useNavigate } from 'react-router-dom';
import Search from '../../components/Search';

const socket = io('');

const HistoryPage = () => {
    const [data, setData] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [query, setQuery] = useState('');
    const navigate = useNavigate();
    
    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch('/api/history');
                const json = await response.json();
                setData(json);
                setFiltered(json);
            } catch (error) {
                console.error('Ошибка получения истории:', error);
            }
        };
        fetchData();
    }, []);
    
    const handleSearch = (value) => {
        setQuery(value);
        if (value.trim() === '') {
            setFiltered(data);
        } else {
            const lower = value.toLowerCase();
            const filteredData = data.filter((item) =>
                                             item.topic.toLowerCase().includes(lower));
            setFiltered(filteredData);
        }
    };
    
    return (
        <div style={{ padding: '20px' }}>
            <h1>История</h1>
            
            <button
                onClick={() => navigate('/menu')}
                style={{ position: 'absolute', top: '20px', right: '20px',
                        padding: '8px 16px', borderRadius: '6px', backgroundColor: '#36A2EB',
                        color: 'white', border: 'none', cursor: 'pointer' }}>Назад в меню</button>
            
            <Search 
                value={query}
                onSearch={handleSearch}
                placeholder="Поиск по топику"
                width="300px" 
            />
            
            <div style={{ overflowY: 'auto', maxHeight: '70vh', marginTop: '20px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ backgroundColor: '#f0f4f8' }}>
                        <tr>
                            <th style={{ padding: '8px', borderBottom: '2px solid #ddd' }}>Топик</th>
                            <th style={{ padding: '8px', borderBottom: '2px solid #ddd' }}>Значение</th>
                            <th style={{ padding: '8px', borderBottom: '2px solid #ddd' }}>Дата и время</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.length === 0 ? (
                            <tr>
                                <td colSpan="3" style={{ padding: '10px', textAlign: 'center' }}>Нет данных</td>
                            </tr>
                        ) : (
                        filtered.map((item, i) => (
                        <tr key={i}>
                                <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{item.topic}</td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{item.value}</td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>
                                    {new Date(item.created_at).toLocaleString()}
                                </td>
                            </tr>
                        ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default HistoryPage;