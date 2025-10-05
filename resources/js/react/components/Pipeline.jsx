import React, { useState } from 'react';

function Pipeline({ data }) {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    if (!data || data.length === 0) {
        return (
            <div className="card pipeline-card">
                <div className="card-header">
                    <h3> Pipeline Nasabah</h3>
                </div>
                <div className="card-body">
                    <p className="no-data">Tidak ada data pipeline tersedia</p>
                </div>
            </div>
        );
    }

    const formatNumber = (num) => {
        return new Intl.NumberFormat('id-ID').format(num);
    };

    const getStageColor = (stage) => {
        const colors = {
            lead: '#6c757d',
            prospect: '#17a2b8',
            negotiation: '#ffc107',
            proposal: '#fd7e14',
            won: '#28a745',
            lost: '#dc3545'
        };
        return colors[stage] || '#6c757d';
    };

    const totalPages = Math.ceil(data.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentData = data.slice(startIndex, endIndex);

    const goToPage = (page) => {
        setCurrentPage(page);
    };

    const goToNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const goToPreviousPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const getPageNumbers = () => {
        const pages = [];
        const maxPagesToShow = 5;
        
        if (totalPages <= maxPagesToShow) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            if (currentPage <= 3) {
                for (let i = 1; i <= 5; i++) {
                    pages.push(i);
                }
                pages.push('...');
                pages.push(totalPages);
            } else if (currentPage >= totalPages - 2) {
                pages.push(1);
                pages.push('...');
                for (let i = totalPages - 4; i <= totalPages; i++) {
                    pages.push(i);
                }
            } else {
                pages.push(1);
                pages.push('...');
                for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                    pages.push(i);
                }
                pages.push('...');
                pages.push(totalPages);
            }
        }
        return pages;
    };

    return (
        <div className="card pipeline-card">
            <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <h3> Pipeline Nasabah</h3>
                    <span style={{ fontSize: '14px', color: '#718096', backgroundColor: '#f7fafc', padding: '4px 12px', borderRadius: '12px', fontWeight: '600' }}>
                        Total: {data.length} data
                    </span>
                </div>
            </div>
            <div className="card-body" style={{ padding: 'clamp(12px, 2.5vw, 20px)', width: '100%', boxSizing: 'border-box' }}>
                <div className="table-responsive" style={{ width: '100%', overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                    <table className="pipeline-table" style={{ minWidth: '800px', width: '100%' }}>
                        <thead>
                            <tr>
                                <th>Nasabah</th>
                                <th>Pegawai</th>
                                <th>Produk</th>
                                <th>Nilai</th>
                                <th>Tahap</th>
                                <th>Probabilitas</th>
                                <th>Target Closing</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentData.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.customer?.name || 'N/A'}</td>
                                    <td>{item.officer?.name || 'N/A'}</td>
                                    <td>{item.product}</td>
                                    <td className="value-cell">Rp {formatNumber(item.value || 0)}</td>
                                    <td>
                                        <span className="stage-badge" style={{ backgroundColor: getStageColor(item.stage) }}>
                                            {item.stage}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="probability-bar">
                                            <div className="probability-fill" style={{ width: `${item.probability}%` }}></div>
                                            <span className="probability-text">{item.probability}%</span>
                                        </div>
                                    </td>
                                    <td>{item.expected_close_date || 'N/A'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', padding: 'clamp(12px, 2vw, 16px)', backgroundColor: '#f8f9fa', borderRadius: '8px', flexWrap: 'wrap', gap: '12px', width: '100%', boxSizing: 'border-box' }}>
                        <div style={{ fontSize: 'clamp(12px, 1.8vw, 14px)', color: '#718096', fontWeight: '500' }}>
                            Menampilkan {startIndex + 1} - {Math.min(endIndex, data.length)} dari {data.length} data
                        </div>
                        <div style={{ display: 'flex', gap: 'clamp(4px, 1vw, 8px)', alignItems: 'center', flexWrap: 'wrap' }}>
                            <button onClick={goToPreviousPage} disabled={currentPage === 1} style={{ padding: '8px 16px', backgroundColor: currentPage === 1 ? '#e2e8f0' : '#667eea', color: currentPage === 1 ? '#a0aec0' : 'white', border: 'none', borderRadius: '6px', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', fontWeight: '600', fontSize: '14px', transition: 'all 0.2s' }}> Prev</button>
                            {getPageNumbers().map((page, index) => (
                                page === '...' ? (
                                    <span key={`ellipsis-${index}`} style={{ padding: '8px 12px', color: '#a0aec0' }}>...</span>
                                ) : (
                                    <button key={page} onClick={() => goToPage(page)} style={{ padding: '8px 12px', backgroundColor: currentPage === page ? '#667eea' : 'white', color: currentPage === page ? 'white' : '#4a5568', border: currentPage === page ? 'none' : '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', fontWeight: currentPage === page ? '700' : '500', fontSize: '14px', minWidth: '36px', transition: 'all 0.2s' }} onMouseEnter={(e) => { if (currentPage !== page) { e.target.style.backgroundColor = '#f7fafc'; } }} onMouseLeave={(e) => { if (currentPage !== page) { e.target.style.backgroundColor = 'white'; } }}>{page}</button>
                                )
                            ))}
                            <button onClick={goToNextPage} disabled={currentPage === totalPages} style={{ padding: '8px 16px', backgroundColor: currentPage === totalPages ? '#e2e8f0' : '#667eea', color: currentPage === totalPages ? '#a0aec0' : 'white', border: 'none', borderRadius: '6px', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', fontWeight: '600', fontSize: '14px', transition: 'all 0.2s' }}>Next </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Pipeline;
