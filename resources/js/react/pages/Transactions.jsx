import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [savings, setSavings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentTransaction, setCurrentTransaction] = useState(null);
    const [formData, setFormData] = useState({
        saving_id: '',
        transaction_code: '',
        type: 'deposit',
        amount: '',
        balance_before: '',
        balance_after: '',
        description: '',
        transaction_date: ''
    });
    const [errors, setErrors] = useState({});
    const [pagination, setPagination] = useState({});

    useEffect(() => {
        fetchTransactions();
        fetchSavings();
    }, []);

    const fetchTransactions = async (page = 1) => {
        try {
            setLoading(true);
            const response = await axios.get(`/transactions?page=${page}`, {
                headers: { 'Accept': 'application/json' }
            });
            setTransactions(response.data.data);
            setPagination({
                current_page: response.data.current_page,
                last_page: response.data.last_page,
                total: response.data.total,
                from: response.data.from,
                to: response.data.to
            });
            setLoading(false);
        } catch (error) {
            console.error('Error fetching transactions:', error);
            setLoading(false);
        }
    };

    const fetchSavings = async () => {
        try {
            const response = await axios.get('/transactions/savings');
            setSavings(response.data);
        } catch (error) {
            console.error('Error fetching savings:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        if (errors[name]) {
            setErrors({ ...errors, [name]: '' });
        }
    };

    const handleSavingChange = (e) => {
        const savingId = e.target.value;
        const selectedSaving = savings.find(s => s.id === parseInt(savingId));
        
        setFormData({ 
            ...formData, 
            saving_id: savingId,
            balance_before: selectedSaving ? selectedSaving.balance : ''
        });
        
        if (errors.saving_id) {
            setErrors({ ...errors, saving_id: '' });
        }
    };

    const handleAmountChange = (e) => {
        const amount = parseFloat(e.target.value) || 0;
        const balanceBefore = parseFloat(formData.balance_before) || 0;
        const type = formData.type;
        
        let balanceAfter = balanceBefore;
        if (type === 'deposit') {
            balanceAfter = balanceBefore + amount;
        } else if (type === 'withdrawal') {
            balanceAfter = balanceBefore - amount;
        }
        
        setFormData({ 
            ...formData, 
            amount: e.target.value,
            balance_after: balanceAfter.toFixed(2)
        });
        
        if (errors.amount) {
            setErrors({ ...errors, amount: '' });
        }
    };

    const handleTypeChange = (e) => {
        const type = e.target.value;
        const amount = parseFloat(formData.amount) || 0;
        const balanceBefore = parseFloat(formData.balance_before) || 0;
        
        let balanceAfter = balanceBefore;
        if (type === 'deposit') {
            balanceAfter = balanceBefore + amount;
        } else if (type === 'withdrawal') {
            balanceAfter = balanceBefore - amount;
        }
        
        setFormData({ 
            ...formData, 
            type: type,
            balance_after: balanceAfter.toFixed(2)
        });
        
        if (errors.type) {
            setErrors({ ...errors, type: '' });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});

        try {
            if (editMode && currentTransaction) {
                await axios.put(`/transactions/${currentTransaction.id}`, formData);
                alert('Transaction berhasil diupdate!');
            } else {
                await axios.post('/transactions', formData);
                alert('Transaction berhasil ditambahkan!');
            }
            
            setShowModal(false);
            resetForm();
            fetchTransactions(pagination.current_page || 1);
        } catch (error) {
            if (error.response && error.response.data.errors) {
                setErrors(error.response.data.errors);
            } else {
                alert('Terjadi kesalahan!');
            }
        }
    };

    const handleEdit = (transaction) => {
        setCurrentTransaction(transaction);
        setFormData({
            saving_id: transaction.saving_id,
            transaction_code: transaction.transaction_code,
            type: transaction.type,
            amount: transaction.amount,
            balance_before: transaction.balance_before,
            balance_after: transaction.balance_after,
            description: transaction.description || '',
            transaction_date: transaction.transaction_date.split('T')[0]
        });
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Apakah Anda yakin ingin menghapus transaction ini?')) return;

        try {
            await axios.delete(`/transactions/${id}`);
            alert('Transaction berhasil dihapus!');
            fetchTransactions(pagination.current_page || 1);
        } catch (error) {
            alert('Gagal menghapus transaction!');
        }
    };

    const handleAdd = () => {
        resetForm();
        setEditMode(false);
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({ 
            saving_id: '', 
            transaction_code: '', 
            type: 'deposit', 
            amount: '', 
            balance_before: '', 
            balance_after: '', 
            description: '', 
            transaction_date: '' 
        });
        setCurrentTransaction(null);
        setErrors({});
    };

    const handlePageChange = (page) => {
        fetchTransactions(page);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const getTypeColor = (type) => {
        switch(type) {
            case 'deposit': return '#27ae60';
            case 'withdrawal': return '#e74c3c';
            default: return '#95a5a6';
        }
    };

    const getTypeIcon = (type) => {
        switch(type) {
            case 'deposit': return '💰';
            case 'withdrawal': return '💸';
            default: return '📋';
        }
    };

    return (
        <div className="regions-container">
            <div className="regions-header">
                <h2>
                    <i className="fas fa-exchange-alt"></i> Master Data Transaksi
                </h2>
                <button className="btn-add" onClick={handleAdd}>
                    <i className="fas fa-plus"></i> Tambah Transaksi
                </button>
            </div>

            {loading ? (
                <div className="loading">Loading...</div>
            ) : (
                <>
                    <div className="regions-table" style={{ overflowX: 'auto', width: '100%' }}>
                        <table style={{ minWidth: '1800px', width: '100%' }}>
                            <thead>
                                <tr>
                                    <th style={{ minWidth: '50px' }}>No</th>
                                    <th style={{ minWidth: '140px' }}>Transaction Code</th>
                                    <th style={{ minWidth: '140px' }}>Date</th>
                                    <th style={{ minWidth: '100px' }}>Type</th>
                                    <th style={{ minWidth: '130px' }}>Amount</th>
                                    <th style={{ minWidth: '130px' }}>Balance Before</th>
                                    <th style={{ minWidth: '130px' }}>Balance After</th>
                                    <th style={{ minWidth: '140px' }}>Account Number</th>
                                    <th style={{ minWidth: '130px' }}>Customer</th>
                                    <th style={{ minWidth: '110px' }}>Officer</th>
                                    <th style={{ minWidth: '110px' }}>Branch</th>
                                    <th style={{ minWidth: '130px' }}>Main Branch</th>
                                    <th style={{ minWidth: '100px' }}>Region</th>
                                    <th style={{ minWidth: '100px' }}>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.length > 0 ? (
                                    transactions.map((transaction, index) => (
                                        <tr key={transaction.id}>
                                            <td>{pagination.from + index}</td>
                                            <td>
                                                <span className="badge badge-primary">{transaction.transaction_code}</span>
                                            </td>
                                            <td>
                                                {new Date(transaction.transaction_date).toLocaleDateString('id-ID', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: getTypeColor(transaction.type), color: 'white'}}>
                                                    {getTypeIcon(transaction.type)} {transaction.type}
                                                </span>
                                            </td>
                                            <td style={{textAlign: 'right'}}>
                                                <strong style={{color: transaction.type === 'deposit' ? '#27ae60' : '#e74c3c'}}>
                                                    {transaction.type === 'deposit' ? '+' : '-'}
                                                    {formatCurrency(transaction.amount)}
                                                </strong>
                                            </td>
                                            <td style={{textAlign: 'right', fontSize: '0.85rem'}}>
                                                {formatCurrency(transaction.balance_before)}
                                            </td>
                                            <td style={{textAlign: 'right', fontSize: '0.85rem'}}>
                                                <strong>{formatCurrency(transaction.balance_after)}</strong>
                                            </td>
                                            <td>
                                                <span className="badge badge-info">{transaction.saving_account?.account_number || '-'}</span>
                                            </td>
                                            <td>
                                                <strong style={{fontSize: '0.85rem'}}>{transaction.saving_account?.customer?.name || '-'}</strong>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#f39c12', color: 'white', fontSize: '0.65rem'}}>
                                                    {transaction.saving_account?.customer?.officer?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#3498db', color: 'white', fontSize: '0.65rem'}}>
                                                    {transaction.saving_account?.customer?.officer?.branch?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#9b59b6', color: 'white', fontSize: '0.65rem'}}>
                                                    {transaction.saving_account?.customer?.officer?.branch?.main_branch?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#e74c3c', color: 'white', fontSize: '0.65rem'}}>
                                                    {transaction.saving_account?.customer?.officer?.branch?.main_branch?.region?.name || '-'}
                                                </span>
                                            </td>
                                            <td className="text-center">
                                                <button 
                                                    className="btn-action btn-edit" 
                                                    onClick={() => handleEdit(transaction)}
                                                    title="Edit"
                                                >
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                                <button 
                                                    className="btn-action btn-delete" 
                                                    onClick={() => handleDelete(transaction.id)}
                                                    title="Hapus"
                                                >
                                                    <i className="fas fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="14" className="text-center">
                                            Tidak ada data transaction
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {pagination.last_page > 1 && (
                        <div className="pagination">
                            <span className="pagination-info">
                                Menampilkan {pagination.from} - {pagination.to} dari {pagination.total} data
                            </span>
                            <div className="pagination-buttons">
                                <button 
                                    onClick={() => handlePageChange(pagination.current_page - 1)}
                                    disabled={pagination.current_page === 1}
                                    className="btn-page"
                                >
                                    <i className="fas fa-chevron-left"></i>
                                </button>
                                <span className="page-number">
                                    Halaman {pagination.current_page} / {pagination.last_page}
                                </span>
                                <button 
                                    onClick={() => handlePageChange(pagination.current_page + 1)}
                                    disabled={pagination.current_page === pagination.last_page}
                                    className="btn-page"
                                >
                                    <i className="fas fa-chevron-right"></i>
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>
                                {editMode ? 'Edit Transaksi' : 'Tambah Transaksi Baru'}
                            </h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Savings Account <span className="required">*</span></label>
                                <select
                                    name="saving_id"
                                    value={formData.saving_id}
                                    onChange={handleSavingChange}
                                    className={errors.saving_id ? 'error' : ''}
                                >
                                    <option value="">Pilih Savings Account</option>
                                    {savings.map(saving => (
                                        <option key={saving.id} value={saving.id}>
                                            {saving.account_number} - {saving.customer?.name} (Balance: {formatCurrency(saving.balance)})
                                        </option>
                                    ))}
                                </select>
                                {errors.saving_id && (
                                    <span className="error-message">{errors.saving_id[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Transaction Code <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="transaction_code"
                                    value={formData.transaction_code}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: TRX-001-2025"
                                    className={errors.transaction_code ? 'error' : ''}
                                />
                                {errors.transaction_code && (
                                    <span className="error-message">{errors.transaction_code[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Transaction Type <span className="required">*</span></label>
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleTypeChange}
                                    className={errors.type ? 'error' : ''}
                                >
                                    <option value="deposit">💰 Deposit</option>
                                    <option value="withdrawal">💸 Withdrawal</option>
                                </select>
                                {errors.type && (
                                    <span className="error-message">{errors.type[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Amount <span className="required">*</span></label>
                                <input
                                    type="number"
                                    name="amount"
                                    value={formData.amount}
                                    onChange={handleAmountChange}
                                    placeholder="Contoh: 1000000"
                                    step="0.01"
                                    min="0"
                                    className={errors.amount ? 'error' : ''}
                                />
                                {errors.amount && (
                                    <span className="error-message">{errors.amount[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Balance Before <span className="required">*</span></label>
                                <input
                                    type="number"
                                    name="balance_before"
                                    value={formData.balance_before}
                                    onChange={handleInputChange}
                                    placeholder="Auto-filled from account"
                                    step="0.01"
                                    min="0"
                                    className={errors.balance_before ? 'error' : ''}
                                    readOnly
                                />
                                {errors.balance_before && (
                                    <span className="error-message">{errors.balance_before[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Balance After <span className="required">*</span></label>
                                <input
                                    type="number"
                                    name="balance_after"
                                    value={formData.balance_after}
                                    onChange={handleInputChange}
                                    placeholder="Auto-calculated"
                                    step="0.01"
                                    min="0"
                                    className={errors.balance_after ? 'error' : ''}
                                    readOnly
                                />
                                {errors.balance_after && (
                                    <span className="error-message">{errors.balance_after[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Transaction Date <span className="required">*</span></label>
                                <input
                                    type="date"
                                    name="transaction_date"
                                    value={formData.transaction_date}
                                    onChange={handleInputChange}
                                    className={errors.transaction_date ? 'error' : ''}
                                />
                                {errors.transaction_date && (
                                    <span className="error-message">{errors.transaction_date[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    placeholder="Keterangan transaksi (opsional)"
                                    rows="3"
                                    className={errors.description ? 'error' : ''}
                                ></textarea>
                                {errors.description && (
                                    <span className="error-message">{errors.description[0]}</span>
                                )}
                            </div>

                            <div className="form-actions">
                                <button 
                                    type="button" 
                                    className="btn-cancel" 
                                    onClick={() => setShowModal(false)}
                                >
                                    Batal
                                </button>
                                <button type="submit" className="btn-submit">
                                    {editMode ? 'Update' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Transactions;
