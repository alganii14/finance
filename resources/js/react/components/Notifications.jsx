import React from 'react';

function Notifications({ data }) {
    const getNotificationIcon = (type) => {
        switch (type) {
            case 'success': return '🎉';
            case 'warning': return '⚠️';
            case 'info': return 'ℹ️';
            case 'alert': return '🔔';
            default: return '📢';
        }
    };

    return (
        <div className="card notifications-card">
            <div className="card-header">
                <h3>🔔 Notifications</h3>
            </div>
            <div className="card-body">
                <div className="notifications-list">
                    {data.length === 0 ? (
                        <p className="no-notifications">No new notifications</p>
                    ) : (
                        data.map((notification, index) => (
                            <div key={index} className={`notification-item ${notification.type}`}>
                                <div className="notification-icon">
                                    {getNotificationIcon(notification.type)}
                                </div>
                                <div className="notification-content">
                                    <h4>{notification.title}</h4>
                                    <p>{notification.message}</p>
                                    <span className="notification-date">
                                        {new Date(notification.date).toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

export default Notifications;
