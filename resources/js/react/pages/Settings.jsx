import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Settings() {
    const [activeTab, setActiveTab] = useState('profile');
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [profileData, setProfileData] = useState({
        name: '',
        email: ''
    });
    const [passwordData, setPasswordData] = useState({
        current_password: '',
        new_password: '',
        new_password_confirmation: ''
    });
    const [errors, setErrors] = useState({});
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/api/auth/me');
            const userData = response.data ?? {};

            setUser(userData);
            setProfileData({
                name: userData.name ?? '',
                email: userData.email ?? ''
            });
            setLoading(false);
        } catch (error) {
            console.error('Error fetching user data:', error);
            setLoading(false);
        }
    };

    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfileData({ ...profileData, [name]: value });
        if (errors[name]) {
            setErrors({ ...errors, [name]: '' });
        }
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData({ ...passwordData, [name]: value });
        if (errors[name]) {
            setErrors({ ...errors, [name]: '' });
        }
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setSuccessMessage('');

        try {
            const response = await axios.put('/api/auth/profile', profileData);
            const updatedUser = response.data?.user ?? profileData;
            setSuccessMessage('Profile berhasil diupdate!');
            setUser({ ...user, ...updatedUser });
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            if (error.response?.status === 422 && error.response.data?.errors) {
                setErrors(error.response.data.errors);
            } else {
                alert('Terjadi kesalahan!');
            }
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setSuccessMessage('');

        // Validation
        if (passwordData.new_password !== passwordData.new_password_confirmation) {
            setErrors({ new_password_confirmation: ['Password confirmation does not match'] });
            return;
        }

        if (passwordData.new_password.length < 8) {
            setErrors({ new_password: ['Password must be at least 8 characters'] });
            return;
        }

        try {
            await axios.put('/api/auth/password', {
                current_password: passwordData.current_password,
                new_password: passwordData.new_password,
                new_password_confirmation: passwordData.new_password_confirmation,
            });
            setSuccessMessage('Password berhasil diubah!');
            setPasswordData({
                current_password: '',
                new_password: '',
                new_password_confirmation: ''
            });
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            if (error.response?.status === 422 && error.response.data?.errors) {
                setErrors(error.response.data.errors);
            } else if (error.response?.data?.message) {
                setErrors({ current_password: [error.response.data.message] });
            } else {
                alert('Terjadi kesalahan!');
            }
        }
    };

    return (
        <div className="regions-container">
            <div className="regions-header">
                <h2>
                    <i className="fas fa-cog"></i> Settings
                </h2>
            </div>

            {loading ? (
                <div className="loading">Loading...</div>
            ) : (
                <div style={{ backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                    {/* Tabs */}
                    <div style={{ 
                        display: 'flex', 
                        borderBottom: '2px solid #ecf0f1',
                        backgroundColor: '#f8f9fa'
                    }}>
                        <button
                            onClick={() => setActiveTab('profile')}
                            style={{
                                flex: 1,
                                padding: '16px 24px',
                                border: 'none',
                                backgroundColor: activeTab === 'profile' ? 'white' : 'transparent',
                                borderBottom: activeTab === 'profile' ? '3px solid #667eea' : 'none',
                                color: activeTab === 'profile' ? '#667eea' : '#7f8c8d',
                                fontWeight: activeTab === 'profile' ? 'bold' : 'normal',
                                cursor: 'pointer',
                                fontSize: '16px',
                                transition: 'all 0.3s'
                            }}
                        >
                            <i className="fas fa-user"></i> Profile
                        </button>
                        <button
                            onClick={() => setActiveTab('password')}
                            style={{
                                flex: 1,
                                padding: '16px 24px',
                                border: 'none',
                                backgroundColor: activeTab === 'password' ? 'white' : 'transparent',
                                borderBottom: activeTab === 'password' ? '3px solid #667eea' : 'none',
                                color: activeTab === 'password' ? '#667eea' : '#7f8c8d',
                                fontWeight: activeTab === 'password' ? 'bold' : 'normal',
                                cursor: 'pointer',
                                fontSize: '16px',
                                transition: 'all 0.3s'
                            }}
                        >
                            <i className="fas fa-lock"></i> Change Password
                        </button>
                        <button
                            onClick={() => setActiveTab('about')}
                            style={{
                                flex: 1,
                                padding: '16px 24px',
                                border: 'none',
                                backgroundColor: activeTab === 'about' ? 'white' : 'transparent',
                                borderBottom: activeTab === 'about' ? '3px solid #667eea' : 'none',
                                color: activeTab === 'about' ? '#667eea' : '#7f8c8d',
                                fontWeight: activeTab === 'about' ? 'bold' : 'normal',
                                cursor: 'pointer',
                                fontSize: '16px',
                                transition: 'all 0.3s'
                            }}
                        >
                            <i className="fas fa-info-circle"></i> About
                        </button>
                    </div>

                    {/* Success Message */}
                    {successMessage && (
                        <div style={{
                            margin: '20px',
                            padding: '12px 16px',
                            backgroundColor: '#d4edda',
                            color: '#155724',
                            borderRadius: '6px',
                            border: '1px solid #c3e6cb'
                        }}>
                            <i className="fas fa-check-circle"></i> {successMessage}
                        </div>
                    )}

                    {/* Tab Content */}
                    <div style={{ padding: '32px' }}>
                        {/* Profile Tab */}
                        {activeTab === 'profile' && (
                            <div>
                                <h3 style={{ marginBottom: '24px', color: '#2c3e50' }}>
                                    <i className="fas fa-user-circle"></i> Profile Information
                                </h3>
                                <form onSubmit={handleProfileSubmit}>
                                    <div className="form-group">
                                        <label>Name <span className="required">*</span></label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={profileData.name}
                                            onChange={handleProfileChange}
                                            placeholder="Your name"
                                            className={errors.name ? 'error' : ''}
                                        />
                                        {errors.name && (
                                            <span className="error-message">{errors.name[0]}</span>
                                        )}
                                    </div>

                                    <div className="form-group">
                                        <label>Email <span className="required">*</span></label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={profileData.email}
                                            onChange={handleProfileChange}
                                            placeholder="your.email@example.com"
                                            className={errors.email ? 'error' : ''}
                                        />
                                        {errors.email && (
                                            <span className="error-message">{errors.email[0]}</span>
                                        )}
                                    </div>

                                    <div className="form-group">
                                        <label>Role</label>
                                        <input
                                            type="text"
                                            value={user?.role || 'User'}
                                            disabled
                                            style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}
                                        />
                                    </div>

                                    <div style={{ marginTop: '24px' }}>
                                        <button type="submit" className="btn-submit">
                                            <i className="fas fa-save"></i> Update Profile
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Password Tab */}
                        {activeTab === 'password' && (
                            <div>
                                <h3 style={{ marginBottom: '24px', color: '#2c3e50' }}>
                                    <i className="fas fa-key"></i> Change Password
                                </h3>
                                <form onSubmit={handlePasswordSubmit}>
                                    <div className="form-group">
                                        <label>Current Password <span className="required">*</span></label>
                                        <input
                                            type="password"
                                            name="current_password"
                                            value={passwordData.current_password}
                                            onChange={handlePasswordChange}
                                            placeholder="Enter current password"
                                            className={errors.current_password ? 'error' : ''}
                                        />
                                        {errors.current_password && (
                                            <span className="error-message">{errors.current_password[0]}</span>
                                        )}
                                    </div>

                                    <div className="form-group">
                                        <label>New Password <span className="required">*</span></label>
                                        <input
                                            type="password"
                                            name="new_password"
                                            value={passwordData.new_password}
                                            onChange={handlePasswordChange}
                                            placeholder="Enter new password (min 8 characters)"
                                            className={errors.new_password ? 'error' : ''}
                                        />
                                        {errors.new_password && (
                                            <span className="error-message">{errors.new_password[0]}</span>
                                        )}
                                    </div>

                                    <div className="form-group">
                                        <label>Confirm New Password <span className="required">*</span></label>
                                        <input
                                            type="password"
                                            name="new_password_confirmation"
                                            value={passwordData.new_password_confirmation}
                                            onChange={handlePasswordChange}
                                            placeholder="Confirm new password"
                                            className={errors.new_password_confirmation ? 'error' : ''}
                                        />
                                        {errors.new_password_confirmation && (
                                            <span className="error-message">{errors.new_password_confirmation[0]}</span>
                                        )}
                                    </div>

                                    <div style={{ marginTop: '24px' }}>
                                        <button type="submit" className="btn-submit">
                                            <i className="fas fa-lock"></i> Change Password
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* About Tab */}
                        {activeTab === 'about' && (
                            <div>
                                <h3 style={{ marginBottom: '24px', color: '#2c3e50' }}>
                                    <i className="fas fa-info-circle"></i> About Application
                                </h3>
                                
                                <div style={{ marginBottom: '32px' }}>
                                    <div style={{ 
                                        padding: '24px', 
                                        backgroundColor: '#f8f9fa', 
                                        borderRadius: '8px',
                                        borderLeft: '4px solid #667eea'
                                    }}>
                                        <h4 style={{ marginBottom: '16px', color: '#667eea' }}>
                                            Financial Dashboard
                                        </h4>
                                        <p style={{ marginBottom: '8px', color: '#7f8c8d' }}>
                                            <strong>Version:</strong> 1.0.0
                                        </p>
                                        <p style={{ marginBottom: '8px', color: '#7f8c8d' }}>
                                            <strong>Technology Stack:</strong> Laravel 11 + React 18 + MySQL
                                        </p>
                                        <p style={{ color: '#7f8c8d' }}>
                                            <strong>Description:</strong> Complete financial company dashboard with master data management, 
                                            transactions tracking, and sales pipeline monitoring.
                                        </p>
                                    </div>
                                </div>

                                <div style={{ marginBottom: '32px' }}>
                                    <h4 style={{ marginBottom: '16px', color: '#2c3e50' }}>
                                        <i className="fas fa-database"></i> Database Statistics
                                    </h4>
                                    <div style={{ 
                                        display: 'grid', 
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                        gap: '16px'
                                    }}>
                                        {[
                                            { icon: '🗺️', label: 'Regions', value: '10', color: '#e74c3c' },
                                            { icon: '🏛️', label: 'Main Branches', value: '20', color: '#9b59b6' },
                                            { icon: '🏢', label: 'Branches', value: '60', color: '#3498db' },
                                            { icon: '👔', label: 'Officers', value: '300', color: '#f39c12' },
                                            { icon: '👥', label: 'Customers', value: '10,000', color: '#95a5a6' },
                                            { icon: '💎', label: 'Savings', value: '15,000', color: '#27ae60' },
                                            { icon: '💰', label: 'Transactions', value: '497,139', color: '#16a085' },
                                            { icon: '📊', label: 'Pipelines', value: '1,500', color: '#8e44ad' }
                                        ].map((item, index) => (
                                            <div key={index} style={{
                                                padding: '20px',
                                                backgroundColor: 'white',
                                                borderRadius: '8px',
                                                border: '1px solid #ecf0f1',
                                                textAlign: 'center',
                                                boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                                            }}>
                                                <div style={{ fontSize: '32px', marginBottom: '8px' }}>
                                                    {item.icon}
                                                </div>
                                                <div style={{ 
                                                    fontSize: '24px', 
                                                    fontWeight: 'bold', 
                                                    color: item.color,
                                                    marginBottom: '4px'
                                                }}>
                                                    {item.value}
                                                </div>
                                                <div style={{ fontSize: '14px', color: '#7f8c8d' }}>
                                                    {item.label}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h4 style={{ marginBottom: '16px', color: '#2c3e50' }}>
                                        <i className="fas fa-list-check"></i> Features
                                    </h4>
                                    <ul style={{ 
                                        listStyle: 'none', 
                                        padding: 0,
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                                        gap: '12px'
                                    }}>
                                        {[
                                            'Master Data Management (8 modules)',
                                            'CRUD Operations with validation',
                                            'Hierarchical data relationships',
                                            'Real-time data pagination',
                                            'Sales Pipeline Management',
                                            'Transaction Tracking',
                                            'Interactive Charts & Analytics',
                                            'Responsive Design'
                                        ].map((feature, index) => (
                                            <li key={index} style={{ 
                                                padding: '12px 16px',
                                                backgroundColor: '#f8f9fa',
                                                borderRadius: '6px',
                                                border: '1px solid #ecf0f1',
                                                color: '#2c3e50'
                                            }}>
                                                <i className="fas fa-check-circle" style={{ color: '#27ae60', marginRight: '8px' }}></i>
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Settings;
