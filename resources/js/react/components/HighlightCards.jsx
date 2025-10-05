import React from 'react';

function HighlightCards({ data, selectedMonth }) {
    if (!data) {
        return <div>Memuat...</div>;
    }

    const formatNumber = (num) => {
        return new Intl.NumberFormat('id-ID').format(num);
    };

    const cards = [
        {
            title: 'Omset Bulanan',
            value: 'Rp ' + formatNumber(data.monthly_revenue || 0),
            icon: '💰',
            gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            subtitle: `Total nilai transaksi (${formatNumber(data.monthly_transactions_count || 0)} transaksi)`
        },
        {
            title: 'Total Nasabah',
            value: formatNumber(data.total_customers || 0),
            icon: '👥',
            gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            subtitle: 'Nasabah aktif'
        },
        {
            title: 'Total Tabungan',
            value: formatNumber(data.total_savings || 0),
            icon: '🏦',
            gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
            subtitle: 'Rekening tabungan'
        },
        {
            title: 'Total Saldo',
            value: 'Rp ' + formatNumber(data.total_balance || 0),
            icon: '💎',
            gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            subtitle: 'Saldo seluruh tabungan'
        },
        {
            title: 'Transaksi',
            value: formatNumber(data.total_transactions || 0),
            icon: '🔄',
            gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
            subtitle: 'Total transaksi'
        },
        {
            title: 'Nilai Transaksi',
            value: 'Rp ' + formatNumber(data.total_transaction_amount || 0),
            icon: '💵',
            gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
            subtitle: 'Total nilai transaksi'
        },
        {
            title: 'Pipeline Aktif',
            value: formatNumber(data.active_pipelines || 0),
            icon: '📋',
            gradient: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
            subtitle: 'Sedang berjalan'
        },
        {
            title: 'Pipeline Berhasil',
            value: formatNumber(data.won_pipelines || 0),
            icon: '✅',
            gradient: 'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)',
            subtitle: 'Deal tertutup'
        },
        {
            title: 'Nilai Pipeline',
            value: 'Rp ' + formatNumber(data.pipeline_value || 0),
            icon: '💰',
            gradient: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
            subtitle: 'Total peluang'
        }
    ];

    return (
        <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
            gap: 'clamp(12px, 2vw, 20px)',
            width: '100%'
        }}>
            {cards.map((card, index) => (
                <div
                    key={index}
                    style={{
                        background: card.gradient,
                        padding: 'clamp(18px, 2.8vw, 24px)',
                        borderRadius: 'clamp(12px, 2vw, 16px)',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                        position: 'relative',
                        overflow: 'hidden',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        cursor: 'pointer',
                        border: 'none',
                        minHeight: 'clamp(140px, 20vw, 180px)',
                        display: 'flex',
                        flexDirection: 'column'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
                        e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.25)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0) scale(1)';
                        e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.15)';
                    }}
                >
                    {/* Background Pattern */}
                    <div style={{
                        position: 'absolute',
                        top: -40,
                        right: -40,
                        width: '150px',
                        height: '150px',
                        background: 'rgba(255,255,255,0.1)',
                        borderRadius: '50%',
                        filter: 'blur(30px)'
                    }}></div>

                    <div style={{ position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column' }}>
                        {/* Header Section */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            justifyContent: 'space-between',
                            marginBottom: 'clamp(12px, 2vw, 16px)',
                            gap: '8px'
                        }}>
                            <div style={{
                                width: 'clamp(44px, 5.5vw, 52px)',
                                height: 'clamp(44px, 5.5vw, 52px)',
                                borderRadius: 'clamp(10px, 1.5vw, 12px)',
                                backgroundColor: 'rgba(255,255,255,0.25)',
                                backdropFilter: 'blur(10px)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 'clamp(20px, 2.8vw, 26px)',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                flexShrink: 0
                            }}>
                                {card.icon}
                            </div>
                        </div>
                        
                        {/* Content Section */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <div>
                                <p style={{ 
                                    margin: 0, 
                                    color: 'rgba(255,255,255,0.9)',
                                    fontSize: 'clamp(11px, 1.8vw, 13px)',
                                    fontWeight: '600',
                                    marginBottom: 'clamp(6px, 1vw, 8px)',
                                    letterSpacing: '0.3px',
                                    lineHeight: '1.3'
                                }}>
                                    {card.title}
                                </p>
                            </div>
                            
                            {/* Value Section */}
                            <div style={{ marginTop: 'auto' }}>
                                <h3 style={{ 
                                    margin: 0, 
                                    color: 'white',
                                    fontSize: 'clamp(20px, 3.2vw, 28px)',
                                    fontWeight: '800',
                                    textShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                    marginBottom: 'clamp(4px, 0.8vw, 6px)',
                                    wordBreak: 'break-word',
                                    lineHeight: '1.1'
                                }}>
                                    {card.value}
                                </h3>
                                <p style={{ 
                                    margin: 0, 
                                    color: 'rgba(255,255,255,0.75)',
                                    fontSize: 'clamp(9px, 1.4vw, 11px)',
                                    fontWeight: '500',
                                    lineHeight: '1.3'
                                }}>
                                    {card.subtitle}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default HighlightCards;
