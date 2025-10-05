import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

function NotificationBell() {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        fetchNotifications();
        
        // Refresh notifications every 5 minutes
        const interval = setInterval(fetchNotifications, 300000);
        
        return () => clearInterval(interval);
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/api/dashboard/notifications');
            setNotifications(response.data);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleDropdown = () => {
        setIsOpen(!isOpen);
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'success': return '🎉';
            case 'warning': return '⚠️';
            case 'info': return 'ℹ️';
            case 'alert': return '🔔';
            default: return '📢';
        }
    };

    const getNotificationColor = (type) => {
        switch (type) {
            case 'success': return '#27ae60';
            case 'warning': return '#f39c12';
            case 'info': return '#3498db';
            case 'alert': return '#e74c3c';
            default: return '#95a5a6';
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInMinutes = Math.floor((now - date) / (1000 * 60));
        
        if (diffInMinutes < 1) return 'Just now';
        if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
        if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours ago`;
        return date.toLocaleDateString('id-ID', { 
            day: 'numeric', 
            month: 'short', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="notification-bell-container" ref={dropdownRef}>
            <button 
                className="notification-bell-btn" 
                onClick={toggleDropdown}
                title="Notifications"
            >
                <span className="bell-icon">🔔</span>
                {notifications.length > 0 && (
                    <span className="notification-badge">{notifications.length}</span>
                )}
            </button>

            {isOpen && (
                <div className="notification-dropdown">
                    <div className="notification-dropdown-header">
                        <h3>🔔 Notifications</h3>
                        {notifications.length > 0 && (
                            <button 
                                className="refresh-btn" 
                                onClick={fetchNotifications}
                                disabled={loading}
                            >
                                {loading ? '⟳' : '↻'}
                            </button>
                        )}
                    </div>

                    <div className="notification-dropdown-body">
                        {loading ? (
                            <div className="notification-loading">
                                <div className="spinner"></div>
                                <p>Loading...</p>
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="no-notifications">
                                <span className="no-notif-icon">📭</span>
                                <p>No new notifications</p>
                            </div>
                        ) : (
                            <div className="notification-list">
                                {notifications.map((notification, index) => (
                                    <div 
                                        key={index} 
                                        className="notification-dropdown-item"
                                        style={{ borderLeftColor: getNotificationColor(notification.type) }}
                                    >
                                        <div className="notification-icon-wrapper">
                                            <span className="notification-type-icon">
                                                {getNotificationIcon(notification.type)}
                                            </span>
                                        </div>
                                        <div className="notification-content-wrapper">
                                            <h4 className="notification-title">{notification.title}</h4>
                                            <p className="notification-message">{notification.message}</p>
                                            <span className="notification-time">
                                                {formatDate(notification.date)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default NotificationBell;
