import React from 'react';
import axios from 'axios';

function Sidebar({ isOpen, onClose }) {
    const handleLinkClick = () => {
        // Close sidebar on mobile when link is clicked
        if (window.innerWidth <= 768 && onClose) {
            onClose();
        }
    };

    // Get current path from window.location
    const currentPath = window.location.pathname;

    // Helper function to check if a link is active
    const isActive = (path) => {
        return currentPath === path || currentPath.startsWith(path + '/');
    };

    return (
        <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
            <div className="sidebar-header">
                <h3 className="sidebar-title">Dashboard Keuangan</h3>
            </div>
            <nav className="sidebar-nav">
                <ul>
                    <li className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}>
                        <a href="/dashboard" className="nav-link" onClick={handleLinkClick}>
                            <i className="icon">📊</i>
                            <span>Dashboard</span>
                        </a>
                    </li>
                    
                    <li className="nav-section">
                        <span className="section-title">Data Master</span>
                    </li>
                    
                    <li className={`nav-item ${isActive('/regions') ? 'active' : ''}`}>
                        <a href="/regions" className="nav-link" onClick={handleLinkClick}>
                            <i className="icon">🗺️</i>
                            <span>Wilayah</span>
                        </a>
                    </li>
                    <li className={`nav-item ${isActive('/main-branches') ? 'active' : ''}`}>
                        <a href="/main-branches" className="nav-link" onClick={handleLinkClick}>
                            <i className="icon">🏛️</i>
                            <span>Kantor Pusat</span>
                        </a>
                    </li>
                    <li className={`nav-item ${isActive('/branches') ? 'active' : ''}`}>
                        <a href="/branches" className="nav-link" onClick={handleLinkClick}>
                            <i className="icon">🏢</i>
                            <span>Cabang</span>
                        </a>
                    </li>
                    <li className={`nav-item ${isActive('/officers') ? 'active' : ''}`}>
                        <a href="/officers" className="nav-link" onClick={handleLinkClick}>
                            <i className="icon">👔</i>
                            <span>Pegawai</span>
                        </a>
                    </li>
                    <li className={`nav-item ${isActive('/customers') ? 'active' : ''}`}>
                        <a href="/customers" className="nav-link" onClick={handleLinkClick}>
                            <i className="icon">👥</i>
                            <span>Nasabah</span>
                        </a>
                    </li>
                    <li className={`nav-item ${isActive('/savings') ? 'active' : ''}`}>
                        <a href="/savings" className="nav-link" onClick={handleLinkClick}>
                            <i className="icon">💎</i>
                            <span>Tabungan</span>
                        </a>
                    </li>
                    <li className={`nav-item ${isActive('/transactions') ? 'active' : ''}`}>
                        <a href="/transactions" className="nav-link" onClick={handleLinkClick}>
                            <i className="icon">💰</i>
                            <span>Transaksi</span>
                        </a>
                    </li>
                    <li className={`nav-item ${isActive('/pipelines') ? 'active' : ''}`}>
                        <a href="/pipelines" className="nav-link" onClick={handleLinkClick}>
                            <i className="icon">📋</i>
                            <span>Pipeline</span>
                        </a>
                    </li>
                    
                </ul>
            </nav>
        </aside>
    );
}

export default Sidebar;
