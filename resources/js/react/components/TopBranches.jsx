import React from 'react';

function TopBranches({ data }) {
    if (!data || data.length === 0) {
        return (
            <div className="card top-branches-card">
                <div className="card-header">
                    <h3>🏆 Cabang Terbaik berdasarkan Total Saldo</h3>
                </div>
                <div className="card-body">
                    <p className="no-data">Tidak ada data cabang tersedia</p>
                </div>
            </div>
        );
    }

    const formatNumber = (num) => {
        return new Intl.NumberFormat('id-ID').format(num);
    };

    return (
        <div className="card top-branches-card" style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}>
            <div className="card-header">
                <h3>🏆 Cabang Terbaik berdasarkan Total Saldo</h3>
            </div>
            <div className="card-body" style={{ padding: 'clamp(12px, 2.5vw, 20px)', width: '100%', boxSizing: 'border-box' }}>
                <div className="branches-list" style={{ width: '100%' }}>
                    {data.map((branch, index) => (
                        <div key={branch.id} className={`branch-item rank-${index + 1}`}>
                            <div className="branch-rank">
                                <span className="rank-number">{index + 1}</span>
                                {index === 0 && <span className="crown">👑</span>}
                            </div>
                            <div className="branch-info">
                                <h4>{branch.name}</h4>
                                <p className="branch-code">
                                    {branch.code} • {branch.officers_count} Pegawai
                                </p>
                            </div>
                            <div className="branch-value">
                                <span className="value">Rp {formatNumber(branch.total_balance || 0)}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default TopBranches;
