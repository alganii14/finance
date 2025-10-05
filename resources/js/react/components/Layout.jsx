import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

function Layout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [isMobile, setIsMobile] = useState(false);

    // Check if mobile on mount and resize
    React.useEffect(() => {
        const checkMobile = () => {
            const mobile = window.innerWidth <= 768;
            setIsMobile(mobile);
            if (mobile) {
                setSidebarOpen(false);
            }
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const closeSidebar = () => {
        if (isMobile) {
            setSidebarOpen(false);
        }
    };

    return (
        <div className="dashboard-layout" style={{ width: '100%', overflowX: 'hidden' }}>
            {/* Mobile Overlay */}
            {sidebarOpen && isMobile && (
                <div 
                    className="sidebar-overlay" 
                    onClick={closeSidebar}
                />
            )}
            
            <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
            <div className={`main-content ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`} style={{ width: '100%', maxWidth: '100vw', overflowX: 'hidden', boxSizing: 'border-box' }}>
                <Header toggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} />
                <div className="content-area" style={{ width: '100%', maxWidth: '100%', overflowX: 'hidden', boxSizing: 'border-box' }}>
                    {children}
                </div>
            </div>
        </div>
    );
}

export default Layout;
