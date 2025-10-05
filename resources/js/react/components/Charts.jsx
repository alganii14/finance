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
        <div className="charts-container" style={{ width: '100%', maxWidth: '100%' }}>
            {/* Pipeline Analytics Cards */}
            <div className="card chart-card" style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}>
                <div className="card-header" style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    padding: 'clamp(16px, 2.5vw, 20px)',
                    borderBottom: 'none'
                }}>
                    <h3 style={{ 
                        margin: 0,
                        fontSize: 'clamp(16px, 2.5vw, 18px)',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}>
                        💎 Analitik Pipeline
                    </h3>
                </div>
                <div className="card-body" style={{ 
                    padding: 'clamp(16px, 3vw, 24px)', 
                    width: '100%', 
                    boxSizing: 'border-box' 
                }}>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
                        gap: 'clamp(12px, 2.5vw, 20px)',
                        width: '100%'
                    }}>
                        {pipelineStats.map((stat, index) => (
                            <div
                                key={index}
                                style={{
                                    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                                    padding: 'clamp(16px, 2.5vw, 20px)',
                                    borderRadius: '12px',
                                    border: '2px solid #e2e8f0',
                                    transition: 'all 0.3s ease',
                                    cursor: 'pointer',
                                    position: 'relative',
                                    overflow: 'hidden',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    minHeight: '140px',
                                    boxSizing: 'border-box'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-4px)';
                                    e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.12)';
                                    e.currentTarget.style.borderColor = stat.color;
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
                                    e.currentTarget.style.borderColor = '#e2e8f0';
                                }}
                            >
                                {/* Background accent */}
                                <div style={{
                                    position: 'absolute',
                                    top: -30,
                                    right: -30,
                                    width: '100px',
                                    height: '100px',
                                    backgroundColor: stat.color,
                                    opacity: 0.06,
                                    borderRadius: '50%'
                                }}></div>
                                
                                <div style={{ position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    {/* Icon and Label */}
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 'clamp(8px, 1.5vw, 12px)',
                                        marginBottom: 'clamp(12px, 2vw, 16px)'
                                    }}>
                                        <div style={{
                                            width: 'clamp(36px, 5vw, 48px)',
                                            height: 'clamp(36px, 5vw, 48px)',
                                            borderRadius: '10px',
                                            backgroundColor: stat.color + '20',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: 'clamp(18px, 2.5vw, 22px)',
                                            flexShrink: 0
                                        }}>
                                            {stat.icon}
                                        </div>
                                        <p style={{
                                            margin: 0,
                                            fontSize: 'clamp(11px, 1.8vw, 13px)',
                                            fontWeight: '600',
                                            color: '#64748b',
                                            letterSpacing: '0.3px',
                                            lineHeight: '1.3',
                                            flex: 1
                                        }}>
                                            {stat.label}
                                        </p>
                                    </div>
                                    
                                    {/* Value */}
                                    <div style={{ marginTop: 'auto' }}>
                                        <h3 style={{
                                            margin: 0,
                                            fontSize: stat.featured ? 'clamp(18px, 3vw, 22px)' : 'clamp(18px, 2.8vw, 20px)',
                                            fontWeight: '800',
                                            color: stat.color,
                                            lineHeight: '1.2',
                                            wordBreak: 'break-word',
                                            display: 'block'
                                        }}>
                                            {stat.value}
                                        </h3>
                                        <div style={{
                                            marginTop: '8px',
                                            paddingTop: '8px',
                                            borderTop: `2px solid ${stat.color}20`,
                                            fontSize: 'clamp(9px, 1.4vw, 10px)',
                                            color: '#94a3b8',
                                            fontWeight: '500',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.5px'
                                        }}>
                                            {stat.featured ? 'Total Value' : 'Count'}
                                        </div>
                                    </div>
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
