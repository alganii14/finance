import React from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

function RevenuePrediction({ data }) {
    if (!data || !data.chart_data) {
        return (
            <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 4px 6px rgba(0,0,0,0.07)',
                border: '1px solid #e2e8f0'
            }}>
                <p style={{ textAlign: 'center', color: '#7f8c8d' }}>
                    Data prediksi tidak tersedia
                </p>
            </div>
        );
    }

    const { chart_data, statistics } = data;

    // Separate historical and prediction data
    const historicalData = chart_data.filter(d => d.type === 'actual');
    const predictionData = chart_data.filter(d => d.type === 'prediction');
    
    // Get last historical point for smooth transition
    const lastHistorical = historicalData[historicalData.length - 1];

    // Prepare chart data
    const labels = chart_data.map(d => d.label);
    
    // Historical line (solid) - only actual data
    const historicalAmounts = historicalData.map(d => d.amount);
    
    // Prediction line (dotted) - starts from last historical, then predictions
    const predictionAmounts = new Array(historicalData.length - 1).fill(null);
    predictionAmounts.push(lastHistorical.amount); // Connect to last historical point
    predictionData.forEach(d => predictionAmounts.push(d.amount));

    const chartData = {
        labels: labels,
        datasets: [
            {
                label: 'Omzet Aktual (Historis)',
                data: [...historicalAmounts, ...new Array(predictionData.length).fill(null)],
                borderColor: 'rgb(102, 126, 234)',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 3,
                tension: 0.4,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: 'rgb(102, 126, 234)',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                fill: false,
                spanGaps: false
            },
            {
                label: 'Prediksi Omzet',
                data: predictionAmounts,
                borderColor: 'rgb(255, 99, 132)',
                backgroundColor: 'rgba(255, 99, 132, 0.1)',
                borderWidth: 3,
                borderDash: [10, 5],
                tension: 0.4,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: 'rgb(255, 99, 132)',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointStyle: 'circle',
                fill: false,
                spanGaps: false
            }
        ]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: true,
                position: 'top',
                labels: {
                    usePointStyle: true,
                    padding: 20,
                    font: {
                        size: 13,
                        weight: '600'
                    }
                }
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12,
                titleFont: {
                    size: 14,
                    weight: 'bold'
                },
                bodyFont: {
                    size: 13
                },
                callbacks: {
                    label: function(context) {
                        let label = context.dataset.label || '';
                        if (label) {
                            label += ': ';
                        }
                        if (context.parsed.y !== null) {
                            label += 'Rp ' + new Intl.NumberFormat('id-ID').format(context.parsed.y);
                        }
                        return label;
                    }
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    callback: function(value) {
                        return 'Rp ' + new Intl.NumberFormat('id-ID', {
                            notation: 'compact',
                            compactDisplay: 'short'
                        }).format(value);
                    },
                    font: {
                        size: 12
                    }
                },
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)'
                }
            },
            x: {
                ticks: {
                    font: {
                        size: 12
                    }
                },
                grid: {
                    display: false
                }
            }
        }
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(value);
    };

    return (
        <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: 'clamp(16px, 3vw, 28px)',
            boxShadow: '0 4px 6px rgba(0,0,0,0.07)',
            border: '1px solid #e2e8f0',
            width: '100%',
            maxWidth: '100%',
            boxSizing: 'border-box',
            overflowX: 'hidden'
        }}>
            {/* Header */}
            <div style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '24px' }}>🔮</span>
                    <h3 style={{ 
                        margin: 0, 
                        fontSize: '20px', 
                        fontWeight: '700',
                        color: '#2d3748'
                    }}>
                        Prediksi Omzet
                    </h3>
                </div>
                <p style={{ 
                    margin: 0, 
                    color: '#718096',
                    fontSize: '14px'
                }}>
                    Proyeksi omzet berdasarkan trend historis dan pipeline
                </p>
            </div>

            {/* Statistics Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
                gap: 'clamp(8px, 2vw, 16px)',
                marginBottom: 'clamp(16px, 3vw, 28px)',
                width: '100%'
            }}>
                <div style={{
                    padding: '16px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white'
                }}>
                    <div style={{ fontSize: '12px', opacity: 0.9, marginBottom: '4px' }}>
                        Rata-rata Pertumbuhan
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: '700' }}>
                        {statistics.avg_growth_rate > 0 ? '+' : ''}{statistics.avg_growth_rate.toFixed(2)}%
                    </div>
                    <div style={{ fontSize: '11px', opacity: 0.8, marginTop: '4px' }}>
                        📈 Trend 6 bulan terakhir
                    </div>
                </div>

                <div style={{
                    padding: '16px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    color: 'white'
                }}>
                    <div style={{ fontSize: '12px', opacity: 0.9, marginBottom: '4px' }}>
                        Omzet Bulan Lalu
                    </div>
                    <div style={{ fontSize: '20px', fontWeight: '700' }}>
                        {formatCurrency(statistics.last_month_actual)}
                    </div>
                    <div style={{ fontSize: '11px', opacity: 0.8, marginTop: '4px' }}>
                        ✅ Data aktual (Sep)
                    </div>
                </div>

                <div style={{
                    padding: '16px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                    color: 'white'
                }}>
                    <div style={{ fontSize: '12px', opacity: 0.9, marginBottom: '4px' }}>
                        Prediksi Bulan Ini (Oktober)
                    </div>
                    <div style={{ fontSize: '20px', fontWeight: '700' }}>
                        {formatCurrency(statistics.next_month_prediction)}
                    </div>
                    <div style={{ fontSize: '11px', opacity: 0.8, marginTop: '4px' }}>
                        🔮 {statistics.prediction_growth > 0 ? '+' : ''}{statistics.prediction_growth.toFixed(1)}% dari bulan lalu
                    </div>
                </div>

                <div style={{
                    padding: '16px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                    color: 'white'
                }}>
                    <div style={{ fontSize: '12px', opacity: 0.9, marginBottom: '4px' }}>
                        Pipeline rata rata
                    </div>
                    <div style={{ fontSize: '20px', fontWeight: '700' }}>
                        {formatCurrency(statistics.total_pipeline_value)}
                    </div>
                    <div style={{ fontSize: '11px', opacity: 0.8, marginTop: '4px' }}>
                        💼 Potensi Oktober 2025
                    </div>
                </div>
            </div>

            {/* Chart */}
            <div style={{ 
                height: 'clamp(250px, 50vw, 400px)',
                padding: 'clamp(8px, 2vw, 16px)',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                marginBottom: 'clamp(12px, 2.5vw, 20px)',
                width: '100%',
                maxWidth: '100%',
                boxSizing: 'border-box',
                overflow: 'hidden'
            }}>
                <Line data={chartData} options={options} />
            </div>

            {/* Legend Info */}
            <div style={{
                display: 'flex',
                gap: '24px',
                padding: '16px',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                flexWrap: 'wrap'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                        width: '32px',
                        height: '3px',
                        backgroundColor: 'rgb(102, 126, 234)',
                        borderRadius: '2px'
                    }}></div>
                    <span style={{ fontSize: '13px', color: '#4a5568', fontWeight: '500' }}>
                        Data Historis (Aktual)
                    </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                        width: '32px',
                        height: '3px',
                        backgroundColor: 'rgb(255, 99, 132)',
                        borderRadius: '2px',
                        backgroundImage: 'repeating-linear-gradient(90deg, rgb(255, 99, 132), rgb(255, 99, 132) 6px, transparent 6px, transparent 12px)'
                    }}></div>
                    <span style={{ fontSize: '13px', color: '#4a5568', fontWeight: '500' }}>
                        Prediksi (Trend + Pipeline)
                    </span>
                </div>
            </div>

            {/* Methodology Note */}
            {/* <div style={{
                marginTop: '20px',
                padding: '16px',
                backgroundColor: '#edf2f7',
                borderRadius: '12px',
                borderLeft: '4px solid #667eea'
            }}>
                <div style={{ 
                    fontSize: '13px', 
                    fontWeight: '600', 
                    color: '#2d3748',
                    marginBottom: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                }}>
                    <span>💡</span>
                    Metodologi Prediksi
                </div>
                <div style={{ fontSize: '12px', color: '#4a5568', lineHeight: '1.6' }}>
                    <strong>Prediksi dihitung dengan:</strong>
                    <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
                        <li><strong>Trend Historis:</strong> Rata-rata pertumbuhan 6 bulan terakhir ({statistics.avg_growth_rate.toFixed(2)}%)</li>
                        <li><strong>Pipeline Bulan Ini:</strong> Σ (Plafon × Probability) untuk nasabah dengan expected close Oktober</li>
                        <li><strong>Formula Oktober:</strong> Prediksi = (Omzet September × Growth Rate) + Pipeline Oktober</li>
                    </ul>
                    <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#edf2f7', borderRadius: '6px' }}>
                        <strong>Contoh Perhitungan Pipeline:</strong><br/>
                        Nasabah A: Plafon Rp 100 jt × 70% probability = Rp 70 jt<br/>
                        Nasabah B: Plafon Rp 50 jt × 50% probability = Rp 25 jt<br/>
                        <strong>Total Pipeline Oktober = Rp 95 jt</strong>
                    </div>
                </div>
            </div> */}
        </div>
    );
}

export default RevenuePrediction;
