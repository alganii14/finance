import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function MonthlyRevenueTrend({ data }) {
    if (!data || !data.trend_data || data.trend_data.length === 0) {
        return (
            <div className="card" style={{ 
                padding: '40px',
                textAlign: 'center',
                backgroundColor: 'white',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}>
                <p style={{ color: '#718096', fontSize: '14px' }}>
                    📊 Tidak ada data trend omzet bulanan
                </p>
            </div>
        );
    }

    const formatNumber = (num) => {
        if (num === null || num === undefined) return '-';
        return new Intl.NumberFormat('id-ID').format(num);
    };

    const formatCurrency = (num) => {
        if (num === null || num === undefined) return '-';
        return 'Rp ' + new Intl.NumberFormat('id-ID').format(num);
    };

    const formatPercentage = (num) => {
        if (num === null || num === undefined) return '-';
        const sign = num >= 0 ? '+' : '';
        return sign + num.toFixed(2) + '%';
    };

    // Custom tooltip
    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div style={{
                    backgroundColor: 'white',
                    padding: '16px',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    border: '1px solid #e2e8f0'
                }}>
                    <p style={{ 
                        fontWeight: '600', 
                        marginBottom: '8px',
                        color: '#2d3748',
                        fontSize: '14px'
                    }}>
                        {data.month_name}
                    </p>
                    <p style={{ 
                        color: '#667eea', 
                        margin: '4px 0',
                        fontSize: '13px',
                        fontWeight: '500'
                    }}>
                        💰 Omzet: {formatCurrency(data.revenue)}
                    </p>
                    {data.growth_amount !== null && (
                        <>
                            <p style={{ 
                                color: data.growth_amount >= 0 ? '#48bb78' : '#f56565', 
                                margin: '4px 0',
                                fontSize: '13px',
                                fontWeight: '500'
                            }}>
                                {data.growth_amount >= 0 ? '📈' : '📉'} Pertumbuhan: {formatCurrency(Math.abs(data.growth_amount))}
                            </p>
                            <p style={{ 
                                color: data.growth_percentage >= 0 ? '#48bb78' : '#f56565', 
                                margin: '4px 0',
                                fontSize: '13px',
                                fontWeight: '600'
                            }}>
                                📊 {formatPercentage(data.growth_percentage)}
                            </p>
                        </>
                    )}
                </div>
            );
        }
        return null;
    };

    // Get latest data for summary
    const latestData = data.trend_data[data.trend_data.length - 1];
    const previousData = data.trend_data.length > 1 ? data.trend_data[data.trend_data.length - 2] : null;

    return (
        <div className="card" style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            overflow: 'hidden'
        }}>
            <div className="card-header" style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                padding: '20px 24px',
                borderBottom: 'none'
            }}>
                <h3 style={{ 
                    margin: 0,
                    color: 'white',
                    fontSize: '18px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                }}>
                    📈 Trend Pertumbuhan Omzet Bulanan
                </h3>
                <p style={{
                    margin: '4px 0 0 0',
                    color: 'rgba(255,255,255,0.9)',
                    fontSize: '13px'
                }}>
                    Analisis pertumbuhan omzet dalam rupiah dan persentase
                </p>
            </div>
            
            <div className="card-body" style={{ padding: '24px' }}>
                {/* Summary Cards */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
                    gap: 'clamp(8px, 2vw, 16px)',
                    marginBottom: 'clamp(16px, 3vw, 24px)',
                    width: '100%'
                }}>
                    <div style={{
                        padding: '16px',
                        backgroundColor: '#f7fafc',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0'
                    }}>
                        <div style={{ 
                            fontSize: '12px', 
                            color: '#718096',
                            marginBottom: '4px',
                            fontWeight: '500'
                        }}>
                            Omzet Bulan Ini
                        </div>
                        <div style={{ 
                            fontSize: '20px', 
                            fontWeight: '600',
                            color: '#667eea'
                        }}>
                            {formatCurrency(latestData.revenue)}
                        </div>
                        <div style={{ 
                            fontSize: '11px', 
                            color: '#a0aec0',
                            marginTop: '2px'
                        }}>
                            {latestData.month_name}
                        </div>
                    </div>

                    {latestData.growth_amount !== null && (
                        <>
                            <div style={{
                                padding: '16px',
                                backgroundColor: latestData.growth_amount >= 0 ? '#f0fff4' : '#fff5f5',
                                borderRadius: '8px',
                                border: `1px solid ${latestData.growth_amount >= 0 ? '#c6f6d5' : '#fed7d7'}`
                            }}>
                                <div style={{ 
                                    fontSize: '12px', 
                                    color: '#718096',
                                    marginBottom: '4px',
                                    fontWeight: '500'
                                }}>
                                    Pertumbuhan (Rp)
                                </div>
                                <div style={{ 
                                    fontSize: '20px', 
                                    fontWeight: '600',
                                    color: latestData.growth_amount >= 0 ? '#48bb78' : '#f56565',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}>
                                    {latestData.growth_amount >= 0 ? '↑' : '↓'}
                                    {formatCurrency(Math.abs(latestData.growth_amount))}
                                </div>
                                <div style={{ 
                                    fontSize: '11px', 
                                    color: '#a0aec0',
                                    marginTop: '2px'
                                }}>
                                    vs bulan sebelumnya
                                </div>
                            </div>

                            <div style={{
                                padding: '16px',
                                backgroundColor: latestData.growth_percentage >= 0 ? '#f0fff4' : '#fff5f5',
                                borderRadius: '8px',
                                border: `1px solid ${latestData.growth_percentage >= 0 ? '#c6f6d5' : '#fed7d7'}`
                            }}>
                                <div style={{ 
                                    fontSize: '12px', 
                                    color: '#718096',
                                    marginBottom: '4px',
                                    fontWeight: '500'
                                }}>
                                    Pertumbuhan (%)
                                </div>
                                <div style={{ 
                                    fontSize: '20px', 
                                    fontWeight: '600',
                                    color: latestData.growth_percentage >= 0 ? '#48bb78' : '#f56565',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}>
                                    {latestData.growth_percentage >= 0 ? '↑' : '↓'}
                                    {Math.abs(latestData.growth_percentage).toFixed(2)}%
                                </div>
                                <div style={{ 
                                    fontSize: '11px', 
                                    color: '#a0aec0',
                                    marginTop: '2px'
                                }}>
                                    tingkat pertumbuhan
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Line Chart */}
                <div style={{ marginTop: 'clamp(16px, 3vw, 24px)', width: '100%', maxWidth: '100%', overflow: 'hidden' }}>
                    <ResponsiveContainer width="100%" height={350}>
                        <LineChart
                            data={data.trend_data}
                            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis 
                                dataKey="month_short" 
                                tick={{ fill: '#718096', fontSize: 12 }}
                                stroke="#cbd5e0"
                            />
                            <YAxis 
                                tick={{ fill: '#718096', fontSize: 12 }}
                                stroke="#cbd5e0"
                                tickFormatter={(value) => {
                                    if (value >= 1000000) {
                                        return (value / 1000000).toFixed(1) + 'M';
                                    } else if (value >= 1000) {
                                        return (value / 1000).toFixed(0) + 'K';
                                    }
                                    return value;
                                }}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend 
                                wrapperStyle={{ paddingTop: '20px' }}
                                iconType="line"
                            />
                            <Line 
                                type="monotone" 
                                dataKey="revenue" 
                                stroke="#667eea" 
                                strokeWidth={3}
                                dot={{ fill: '#667eea', r: 5 }}
                                activeDot={{ r: 7 }}
                                name="Omzet (Rp)"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Formula Info */}
                {/* <div style={{
                    marginTop: '24px',
                    padding: '16px',
                    backgroundColor: '#edf2f7',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e0'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '8px'
                    }}>
                        <span style={{ fontSize: '16px' }}>📐</span>
                        <strong style={{ fontSize: '13px', color: '#2d3748' }}>
                            Rumus Pertumbuhan:
                        </strong>
                    </div>
                    <p style={{ 
                        margin: '8px 0 4px 0',
                        fontSize: '13px',
                        color: '#4a5568',
                        fontFamily: 'monospace',
                        backgroundColor: 'white',
                        padding: '8px 12px',
                        borderRadius: '4px',
                        border: '1px solid #e2e8f0'
                    }}>
                        Growth (%) = [(Omzet Periode Ini - Omzet Periode Sebelumnya) / Omzet Periode Sebelumnya] × 100%
                    </p>
                    <p style={{ 
                        margin: '8px 0 0 0',
                        fontSize: '12px',
                        color: '#718096'
                    }}>
                        💡 Nilai positif (+) menunjukkan pertumbuhan, nilai negatif (-) menunjukkan penurunan
                    </p>
                </div> */}
            </div>
        </div>
    );
}

export default MonthlyRevenueTrend;
