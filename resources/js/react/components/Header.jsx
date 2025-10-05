import React from 'react';
import NotificationBell from './NotificationBell';

function Header({ toggleSidebar, sidebarOpen }) {
    return (
        <header className="dashboard-header" style={{
            padding: 'clamp(10px, 2vw, 15px) clamp(12px, 2.5vw, 30px)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 'clamp(8px, 2vw, 20px)',
            flexWrap: 'nowrap',
            width: '100%',
            boxSizing: 'border-box'
        }}>
            <div className="header-left" style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'clamp(8px, 2vw, 20px)',
                flex: '1',
                minWidth: 0
            }}>
                <button className="sidebar-toggle" onClick={toggleSidebar} style={{
                    background: 'none',
                    border: 'none',
                    fontSize: 'clamp(20px, 3vw, 24px)',
                    cursor: 'pointer',
                    padding: 'clamp(4px, 1vw, 8px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                }}>
                    {sidebarOpen ? '☰' : '☰'}
                </button>
                <h1 className="page-title" style={{
                    fontSize: 'clamp(14px, 2.5vw, 24px)',
                    fontWeight: '600',
                    color: '#2c3e50',
                    margin: 0,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    flex: '1',
                    minWidth: 0
                }}>
                    Dashboard Overview
                </h1>
            </div>
            <div className="header-right" style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'clamp(8px, 1.5vw, 15px)',
                flexShrink: 0
            }}>
                <NotificationBell />
                <div className="header-profile" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'clamp(6px, 1.5vw, 10px)',
                    flexShrink: 0
                }}>
                    <img 
                        src="https://via.placeholder.com/40" 
                        alt="User" 
                        className="avatar" 
                        style={{
                            width: 'clamp(32px, 5vw, 40px)',
                            height: 'clamp(32px, 5vw, 40px)',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            border: '2px solid #e2e8f0',
                            flexShrink: 0
                        }}
                    />
                    <span className="user-name" style={{
                        fontSize: 'clamp(12px, 2vw, 14px)',
                        fontWeight: '500',
                        color: '#2c3e50',
                        display: 'inline-block',
                        maxWidth: 'clamp(50px, 15vw, 100px)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                    }}>
                        Admin
                    </span>
                </div>
            </div>
        </header>
    );
}

export default Header;
