import React, { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { Line } from 'react-chartjs-2';
import { useNavigate } from 'react-router-dom';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    TimeScale,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
} from 'chart.js';
import 'chartjs-adapter-date-fns';

ChartJS.register(
    CategoryScale,
    LinearScale,
    TimeScale,
    PointElement,
    LineElement,
    Tooltip,
    Legend
);

const socket = io('');

const MonitoringPage = () => {
    const [chartData, setChartData] = useState({ datasets: [] });

    const [notifications, setNotifications] = useState([]);
    const topicColors = useRef({});
    
    useEffect(() => {
        const fetchChartData = async () => {
            try {
                const response = await fetch('/api/history');
                const data = await response.json();
                console.log('data', data);
                
                const initNotifications = data
                .slice(-50)
                .reverse()
                .map(item => ({
                    topic: item.topic,
                    value: item.value,
                    time: new Date(item.created_at).toLocaleTimeString(),
                    color: topicColors.current[item.topic] || '#999'
                }));
                setNotifications(initNotifications);
                
                const groupedData = {};
                data.forEach(item => {
                    if (!groupedData[item.topic]) {
                        groupedData[item.topic] = [];
                    }
                    groupedData[item.topic].push({
                        x: new Date(item.created_at),
                        y: parseFloat(item.value)
                    });
                });

                const datasets = Object.keys(groupedData).map(topic => {
                    const color = topicColors.current[topic] || getRandomColor();
                    topicColors.current[topic] = color;
                    
                    return {
                        label: topic,
                        data: groupedData[topic].slice(-50), 
                        borderColor: color,
                        backgroundColor: 'rgba(75, 192, 192, 0.1)',
                        borderWidth: 2,
                        tension: 0.1,
                        fill: false                        
                    };
                });

                setChartData({ datasets });
            } catch (error) {
                console.error('Error fetching chart data:', error);
            }
        };

        fetchChartData();

        const handleSocketNotification = (notification) => {
            const topicToUpdate = notification.topic;
            if (!topicColors.current[topicToUpdate]) {
                topicColors.current[topicToUpdate] = getRandomColor();
            }
            
            setChartData(prevData => {
                const datasetIndex = prevData.datasets.findIndex(dataset => dataset.label === topicToUpdate);

                const updatedDatasets = [...prevData.datasets];
                const newDataPoint = {
                    x: new Date(notification.created_at),
                    y: parseFloat(notification.value)
                };

                if (datasetIndex !== -1) {
                    const currentDataset = updatedDatasets[datasetIndex];
                    const updatedData = [...currentDataset.data, newDataPoint].slice(-50);
                    
                    updatedDatasets[datasetIndex] = {
                        ...currentDataset,
                        data: updatedData
                    };
                } else {                  
                    const newDataset = {
                        label: topicToUpdate,
                        data: [newDataPoint],
                        borderColor: topicColors.current[topicToUpdate],
                        backgroundColor: 'rgba(75, 192, 192, 0.1)',
                        borderWidth: 2,
                        tension: 0.1,
                        fill: false
                    };
                    updatedDatasets.push(newDataset);
                }

                return { datasets: updatedDatasets };
            });
            
            const color = topicColors.current[topicToUpdate] || '#999'
            
            setNotifications(prev => {
                const updated = [
                    {
                        topic: notification.topic,
                        value: notification.value,
                        time: new Date(notification.created_at).toLocaleTimeString(),
                        color
                    },
                    ...prev
                ].slice(0, 50);
                return updated;
            });
        };

        socket.on('notification', handleSocketNotification);

        return () => {
            socket.off('notification', handleSocketNotification);
        };
    }, []);
    
    const getRandomColor = () => {
        const colors = [
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', 
            '#9966FF', '#FF9F40', '#8C9EFF', '#69F0AE'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    };
    
    const navigate = useNavigate();
    
    return (
        <div style={{ padding: '20px' }}>
            <h1>MQTT Monitoring</h1>
            <div style={{ display: 'flex', gap: '20px' }}>
            <div style={{ flex: 2, height: '500px' }}>
                <Line 
                    data={chartData} 
                    options={{ 
                        responsive: true, 
                        maintainAspectRatio: false,
                        scales: {
                            x: {
                                type: 'time',
                                time: {
                                    tooltipFormat: 'HH:mm:ss',
                                    displayFormats: {
                                        second: 'HH:mm:ss',
                                        minute: 'HH:mm',
                                        hour: 'HH:mm'
                                    },
                                },
                                title: {
                                    display: true,
                                    text: 'Time'
                                }
                            },
                            y: {
                                title: {
                                    display: true,
                                    text: 'Value'
                                }
                            }
                        }
                    }} 
                />
            </div>
                <button 
                    onClick={() => navigate('/menu')}
                    style={{ position: 'absolute', top: '20px', right: '20px',
                        padding: '8px 16px', borderRadius: '6px', backgroundColor: '#36A2EB',
                        color: 'white', border: 'none', cursor: 'pointer', zIndex: 1000 }}>Назад в меню</button>
                <div style={{ position: 'absolute', flex: 1, maxHeight: '500px', overflowY: 'auto', border: '1px solid #ddd',
                        borderRadius: '8px', padding: '0 10px 10px 10px', background: '#fafafa', position: 'relative' }}>
                    <h3 style={{ position: 'sticky', top: 0, background: '#fafafa',
                               margin: 0, padding: '10px 0', borderBottom: '1px solid #ddd', zIndex: 1}}>Журнал</h3>
                    {notifications.length === 0 ? (
                    <p>Нет уведомлений</p>
                    ) : (
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        {notifications.map((n, i) => (
                            <li key={i}
                                style={{ marginBottom: '8px', padding: '6px 8px', borderLeft: `6px solid ${n.color}`,
                                        backgroundColor: 'white', borderRadius: '4px', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>
                                    <strong>{n.topic}</strong> - {n.value}<br />
                                    <small>{n.time}</small>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                
            </div>
            {chartData.datasets && chartData.datasets.length === 0 && (
                <div>Waiting for MQTT messages...</div>
            )}
        </div>
    );
};

export default MonitoringPage;