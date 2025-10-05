import React from 'react';

function Charts({ data }) {
    if (!data) {
        return null;
    }

    const formatNumber = (num) => {
        return new Intl.NumberFormat('id-ID').format(num);
    };

    // Calculate pipeline statistics
    const pipelineStats = [
        {
            icon: '📋',
            label: 'Pipeline Aktif',
            value: formatNumber(data.active_pipelines || 0),
            color: '#3b82f6'
        },
        {
            icon: '✅',
            label: 'Pipeline Berhasil',
            value: formatNumber(data.won_pipelines || 0),
            color: '#10b981'
        },
        {
            icon: '💎',
            label: 'Total Nilai Pipeline',
            value: 'Rp ' + formatNumber(data.pipeline_value || 0),
            color: '#8b5cf6',
            featured: true
        },
        {
            icon: '💵',
            label: 'Nilai Transaksi',
            value: 'Rp ' + formatNumber(data.total_transaction_amount || 0),
            color: '#f59e0b',
            featured: true
        }
    ];

    return (
        <div className="charts-container">
            {/* Pipeline Analytics Cards */}
            <div className="card chart-card">
                <div className="card-header">
                    <h3>� Analitik Pipeline</h3>
                </div>
                <div className="card-body" style={{ padding: 'clamp(12px, 2.5vw, 20px)', width: '100%', boxSizing: 'border-box' }}>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))',
                        gap: 'clamp(8px, 2vw, 16px)',
                        width: '100%'
                    }}>
                        {pipelineStats.map((stat, index) => (
                            <div
                                key={index}
                                style={{
                                    backgroundColor: '#f8fafc',
                                    padding: '20px',
                                    borderRadius: '12px',
                                    border: '2px solid #e2e8f0',
                                    transition: 'all 0.3s ease',
                                    cursor: 'pointer',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-4px)';
                                    e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)';
                                    e.currentTarget.style.borderColor = stat.color;
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = 'none';
                                    e.currentTarget.style.borderColor = '#e2e8f0';
                                }}
                            >
                                {/* Background accent */}
                                <div style={{
                                    position: 'absolute',
                                    top: -20,
                                    right: -20,
                                    width: '80px',
                                    height: '80px',
                                    backgroundColor: stat.color,
                                    opacity: 0.05,
                                    borderRadius: '50%'
                                }}></div>
                                
                                <div style={{ position: 'relative', zIndex: 1 }}>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        marginBottom: '12px'
                                    }}>
                                        <div style={{
                                            width: '40px',
                                            height: '40px',
                                            borderRadius: '10px',
                                            backgroundColor: stat.color + '15',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '20px'
                                        }}>
                                            {stat.icon}
                                        </div>
                                        <p style={{
                                            margin: 0,
                                            fontSize: '13px',
                                            fontWeight: '600',
                                            color: '#64748b',
                                            letterSpacing: '0.3px'
                                        }}>
                                            {stat.label}
                                        </p>
                                    </div>
                                    <h3 style={{
                                        margin: 0,
                                        fontSize: stat.featured ? '24px' : '22px',
                                        fontWeight: '800',
                                        color: '#1e293b',
                                        lineHeight: '1.2'
                                    }}>
                                        {stat.value}
                                    </h3>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Charts;
