import React from 'react';
import { useNavigate } from 'react-router-dom';

const MenuPage = () => {
    const navigate = useNavigate();
    
    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
            
            <div style={{ paddingTop: '40px', textAlign: 'center' }}>
            <h1 style={{ margin: '0px', fontSize: '32px' }}>Меню</h1>
            </div>
            
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column',
                    justifyContent: 'center', gap: '20px', alignItems: 'center' }}>
            <button  
                onClick={() => navigate('/monitoring')}
                style={{ width: '200px', height: '40px', fontSize: '16px', 
                        borderRadius: '6px', backgroundColor: '#36A2EB',
                        color: 'white', border: 'none', cursor: 'pointer' }}>Мониторинг</button>
            <button  
                onClick={() => navigate('/history')}
                style={{ width: '200px', height: '40px', fontSize: '16px', 
                        borderRadius: '6px', backgroundColor: '#36A2EB',
                        color: 'white', border: 'none', cursor: 'pointer' }}>История</button>
            </div>
        </div>
    );
};

export default MenuPage;