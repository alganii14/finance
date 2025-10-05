import React, { useState, useEffect } from 'react';
import axios from 'axios';
import HighlightCards from './HighlightCards';
import TopBranches from './TopBranches';
import Charts from './Charts';
import Pipeline from './Pipeline';
import FilterBar from './FilterBar';
import MonthlyRevenueTrend from './MonthlyRevenueTrend';
import RevenuePrediction from './RevenuePrediction';

function Dashboard() {
    const [statistics, setStatistics] = useState(null);
    const [topBranches, setTopBranches] = useState([]);
    const [pipeline, setPipeline] = useState([]);
    const [monthlyTrend, setMonthlyTrend] = useState(null);
    const [predictionData, setPredictionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        region_id: '',
        main_branch_id: '',
        branch_id: '',
        officer_id: ''
    });
    const [selectedMonth, setSelectedMonth] = useState(
        new Date().toISOString().substring(0, 7) // Format: YYYY-MM
    );

    useEffect(() => {
        loadDashboardData();
    }, [filters, selectedMonth]);

    const loadDashboardData = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (filters.region_id) params.append('region_id', filters.region_id);
            if (filters.main_branch_id) params.append('main_branch_id', filters.main_branch_id);
            if (filters.branch_id) params.append('branch_id', filters.branch_id);
            if (filters.officer_id) params.append('officer_id', filters.officer_id);
            if (selectedMonth) params.append('month', selectedMonth);

            const [
                statisticsRes,
                branchesRes,
                pipelineRes,
                trendRes,
                predictionRes
            ] = await Promise.all([
                axios.get(`/api/dashboard/statistics?${params}`),
                axios.get(`/api/dashboard/top-branches?${params}`),
                axios.get(`/api/dashboard/customer-pipeline?${params}`),
                axios.get(`/api/dashboard/monthly-revenue-trend?${params}`),
                axios.get(`/api/dashboard/revenue-prediction?${params}`)
            ]);

            setStatistics(statisticsRes.data);
            setTopBranches(branchesRes.data);
            setPipeline(pipelineRes.data);
            setMonthlyTrend(trendRes.data);
            setPredictionData(predictionRes.data);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
    };

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '60vh',
                gap: '20px'
            }}>
                <div style={{
                    width: '60px',
                    height: '60px',
                    border: '4px solid #f3f3f3',
                    borderTop: '4px solid #667eea',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                }}></div>
                <p style={{ color: '#7f8c8d', fontSize: '16px', fontWeight: '500' }}>
                    Memuat data dashboard...
                </p>
            </div>
        );
    }

    return (
        <div style={{ 
            padding: '0',
            backgroundColor: '#f5f7fa',
            minHeight: '100vh',
            width: '100%',
            overflowX: 'hidden'
        }}>
            {/* Header Section */}
            <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                padding: 'clamp(16px, 4vw, 32px) clamp(12px, 3vw, 32px) clamp(80px, 15vw, 140px)',
                marginBottom: 'clamp(-60px, -10vw, -100px)',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                width: '100%'
            }}>
                <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'flex-start',
                    marginBottom: 'clamp(16px, 3vw, 24px)',
                    flexWrap: 'wrap',
                    gap: '16px'
                }}>
                    <div style={{ flex: '1', minWidth: '200px' }}>
                        <h1 style={{ 
                            color: 'white', 
                            margin: 0, 
                            fontSize: 'clamp(20px, 4vw, 32px)',
                            fontWeight: '700',
                            marginBottom: '8px'
                        }}>
                            📊 Ringkasan Dashboard
                        </h1>
                        <p style={{ 
                            color: 'rgba(255,255,255,0.9)', 
                            margin: 0,
                            fontSize: 'clamp(12px, 2vw, 16px)'
                        }}>
                            Selamat datang! Berikut ringkasan performa keuangan Anda
                        </p>
                    </div>
                    <div style={{
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        padding: 'clamp(8px, 1.5vw, 12px) clamp(12px, 2vw, 20px)',
                        borderRadius: '12px',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.3)'
                    }}>
                        <p style={{ 
                            color: 'white', 
                            margin: 0,
                            fontSize: 'clamp(10px, 1.8vw, 14px)',
                            fontWeight: '500',
                            whiteSpace: 'nowrap'
                        }}>
                            🕐 {new Date().toLocaleDateString('id-ID', { 
                                weekday: 'long', 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric' 
                            })}
                        </p>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ 
                padding: '0 clamp(12px, 3vw, 32px) clamp(16px, 3vw, 32px)',
                width: '100%',
                boxSizing: 'border-box'
            }}>
                {/* Filter Bar */}
                <div style={{ marginBottom: 'clamp(16px, 3vw, 24px)', width: '100%' }}>
                    <FilterBar onFilterChange={handleFilterChange} filters={filters} />
                </div>
                
                {/* Month Filter for Revenue */}
                <div style={{ 
                    marginBottom: 'clamp(16px, 3vw, 24px)',
                    backgroundColor: 'white',
                    padding: 'clamp(12px, 2vw, 16px) clamp(16px, 2.5vw, 20px)',
                    borderRadius: '12px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'clamp(8px, 2vw, 16px)',
                    flexWrap: 'wrap',
                    width: '100%',
                    boxSizing: 'border-box'
                }}>
                    <label style={{
                        fontSize: 'clamp(12px, 1.8vw, 14px)',
                        fontWeight: '600',
                        color: '#2d3748',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}>
                        <span style={{ fontSize: 'clamp(16px, 2.5vw, 18px)' }}>📅</span>
                        Filter Omset Bulan:
                    </label>
                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '8px',
                            border: '2px solid #e2e8f0',
                            fontSize: 'clamp(12px, 1.8vw, 14px)',
                            fontWeight: '500',
                            outline: 'none',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            backgroundColor: '#f7fafc',
                            maxWidth: '200px'
                        }}
                        onFocus={(e) => {
                            e.target.style.borderColor = '#667eea';
                            e.target.style.backgroundColor = 'white';
                        }}
                        onBlur={(e) => {
                            e.target.style.borderColor = '#e2e8f0';
                            e.target.style.backgroundColor = '#f7fafc';
                        }}
                    />
                    <span style={{
                        fontSize: 'clamp(10px, 1.5vw, 12px)',
                        color: '#718096',
                        fontWeight: '500'
                    }}>
                        {new Date(selectedMonth + '-01').toLocaleDateString('id-ID', { 
                            month: 'long', 
                            year: 'numeric' 
                        })}
                    </span>
                </div>
                
                {/* Highlight Cards */}
                {statistics && (
                    <div style={{ marginBottom: 'clamp(16px, 3vw, 24px)', width: '100%' }}>
                        <HighlightCards data={statistics} selectedMonth={selectedMonth} />
                    </div>
                )}
                
                {/* Revenue Prediction Chart - Full Width */}
                {predictionData && (
                    <div style={{ marginBottom: 'clamp(16px, 3vw, 24px)', width: '100%' }}>
                        <RevenuePrediction data={predictionData} />
                    </div>
                )}

                {/* Monthly Revenue Trend Chart - Full Width */}
                {monthlyTrend && (
                    <div style={{ marginBottom: 'clamp(16px, 3vw, 24px)', width: '100%' }}>
                        <MonthlyRevenueTrend data={monthlyTrend} />
                    </div>
                )}

                {/* Charts Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 350px), 1fr))',
                    gap: 'clamp(12px, 2.5vw, 24px)',
                    marginBottom: 'clamp(16px, 3vw, 24px)',
                    width: '100%'
                }}>
                    {statistics && <Charts data={statistics} />}
                    {topBranches && topBranches.length > 0 && <TopBranches data={topBranches} />}
                </div>
                
                {/* Pipeline Section */}
                {pipeline && pipeline.length > 0 && (
                    <div style={{ marginTop: 'clamp(16px, 3vw, 24px)', width: '100%' }}>
                        <Pipeline data={pipeline} />
                    </div>
                )}
            </div>

            <style jsx>{`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                
                @media (max-width: 768px) {
                    input[type="month"] {
                        width: 100%;
                        max-width: 100% !important;
                    }
                }
            `}</style>
        </div>
    );
}

export default Dashboard;
