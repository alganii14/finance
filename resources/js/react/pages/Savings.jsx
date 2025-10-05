import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Savings() {
    const [savings, setSavings] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentSaving, setCurrentSaving] = useState(null);
    const [formData, setFormData] = useState({
        customer_id: '',
        account_number: '',
        category: 'Tabungan Reguler',
        balance: '',
        interest_rate: '',
        opening_date: '',
        status: 'active'
    });
    const [errors, setErrors] = useState({});
    const [pagination, setPagination] = useState({});

    useEffect(() => {
        fetchSavings();
        fetchCustomers();
    }, []);

    const fetchSavings = async (page = 1) => {
        try {
            setLoading(true);
            const response = await axios.get(`/savings?page=${page}`, {
                headers: { 'Accept': 'application/json' }
            });
            setSavings(response.data.data);
            setPagination({
                current_page: response.data.current_page,
                last_page: response.data.last_page,
                total: response.data.total,
                from: response.data.from,
                to: response.data.to
            });
            setLoading(false);
        } catch (error) {
            console.error('Error fetching savings:', error);
            setLoading(false);
        }
    };

    const fetchCustomers = async () => {
        try {
            const response = await axios.get('/savings/customers');
            setCustomers(response.data);
        } catch (error) {
            console.error('Error fetching customers:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        if (errors[name]) {
            setErrors({ ...errors, [name]: '' });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});

        try {
            if (editMode && currentSaving) {
                await axios.put(`/savings/${currentSaving.id}`, formData);
                alert('Saving berhasil diupdate!');
            } else {
                await axios.post('/savings', formData);
                alert('Saving berhasil ditambahkan!');
            }
            
            setShowModal(false);
            resetForm();
            fetchSavings(pagination.current_page || 1);
        } catch (error) {
            if (error.response && error.response.data.errors) {
                setErrors(error.response.data.errors);
            } else {
                alert('Terjadi kesalahan!');
            }
        }
    };

    const handleEdit = (saving) => {
        setCurrentSaving(saving);
        setFormData({
            customer_id: saving.customer_id,
            account_number: saving.account_number,
            category: saving.category,
            balance: saving.balance,
            interest_rate: saving.interest_rate,
            opening_date: saving.opening_date,
            status: saving.status
        });
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Apakah Anda yakin ingin menghapus saving ini?')) return;

        try {
            await axios.delete(`/savings/${id}`);
            alert('Saving berhasil dihapus!');
            fetchSavings(pagination.current_page || 1);
        } catch (error) {
            alert('Gagal menghapus saving!');
        }
    };

    const handleAdd = () => {
        resetForm();
        setEditMode(false);
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({ 
            customer_id: '', 
            account_number: '', 
            category: 'Tabungan Reguler', 
            balance: '', 
            interest_rate: '', 
            opening_date: '', 
            status: 'active' 
        });
        setCurrentSaving(null);
        setErrors({});
    };

    const handlePageChange = (page) => {
        fetchSavings(page);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div className="regions-container">
            <div className="regions-header">
                <h2>
                    <i className="fas fa-piggy-bank"></i> Master Data Savings
                </h2>
                <button className="btn-add" onClick={handleAdd}>
                    <i className="fas fa-plus"></i> Tambah Saving
                </button>
            </div>

            {loading ? (
                <div className="loading">Loading...</div>
            ) : (
                <>
                    <div className="regions-table">
                        <table>
                            <thead>
                                <tr>
                                    <th width="3%">No</th>
                                    <th width="10%">Account Number</th>
                                    <th width="12%">Customer</th>
                                    <th width="8%">Category</th>
                                    <th width="10%">Balance</th>
                                    <th width="7%">Interest</th>
                                    <th width="8%">Opening Date</th>
                                    <th width="7%">Status</th>
                                    <th width="8%">Officer</th>
                                    <th width="8%">Branch</th>
                                    <th width="8%">Main Branch</th>
                                    <th width="6%">Region</th>
                                    <th width="5%">Trx</th>
                                    <th width="5%">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {savings.length > 0 ? (
                                    savings.map((saving, index) => (
                                        <tr key={saving.id}>
                                            <td>{pagination.from + index}</td>
                                            <td>
                                                <span className="badge badge-primary">{saving.account_number}</span>
                                            </td>
                                            <td>
                                                <strong>{saving.customer?.name}</strong>
                                                <br />
                                                <small style={{color: '#666'}}>{saving.customer?.customer_id}</small>
                                            </td>
                                            <td>
                                                <span className={`badge ${
                                                    saving.category === 'Tabungan Reguler' ? 'badge-info' : 
                                                    saving.category === 'Tabungan Berjangka' ? 'badge-primary' : 
                                                    'badge-success'
                                                }`}>
                                                    {saving.category}
                                                </span>
                                            </td>
                                            <td style={{textAlign: 'right'}}>
                                                <strong>{formatCurrency(saving.balance)}</strong>
                                            </td>
                                            <td className="text-center">
                                                <span className="badge" style={{backgroundColor: '#27ae60', color: 'white'}}>
                                                    {saving.interest_rate}%
                                                </span>
                                            </td>
                                            <td>{new Date(saving.opening_date).toLocaleDateString('id-ID')}</td>
                                            <td>
                                                <span className={`badge ${
                                                    saving.status === 'active' ? 'badge-success' : 
                                                    saving.status === 'dormant' ? 'badge-warning' : 
                                                    'badge-danger'
                                                }`}>
                                                    {saving.status}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#f39c12', color: 'white', fontSize: '0.7rem'}}>
                                                    {saving.customer?.officer?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#3498db', color: 'white', fontSize: '0.7rem'}}>
                                                    {saving.customer?.officer?.branch?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#9b59b6', color: 'white', fontSize: '0.7rem'}}>
                                                    {saving.customer?.officer?.branch?.main_branch?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#e74c3c', color: 'white', fontSize: '0.7rem'}}>
                                                    {saving.customer?.officer?.branch?.main_branch?.region?.name || '-'}
                                                </span>
                                            </td>
                                            <td className="text-center">
                                                <span className="badge badge-info">{saving.transactions_count}</span>
                                            </td>
                                            <td className="text-center">
                                                <button 
                                                    className="btn-action btn-edit" 
                                                    onClick={() => handleEdit(saving)}
                                                    title="Edit"
                                                >
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                                <button 
                                                    className="btn-action btn-delete" 
                                                    onClick={() => handleDelete(saving.id)}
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
                                            Tidak ada data saving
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
                                {editMode ? 'Edit Saving' : 'Tambah Saving Baru'}
                            </h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Customer <span className="required">*</span></label>
                                <select
                                    name="customer_id"
                                    value={formData.customer_id}
                                    onChange={handleInputChange}
                                    className={errors.customer_id ? 'error' : ''}
                                >
                                    <option value="">Pilih Customer</option>
                                    {customers.map(customer => (
                                        <option key={customer.id} value={customer.id}>
                                            {customer.customer_id} - {customer.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.customer_id && (
                                    <span className="error-message">{errors.customer_id[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Account Number <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="account_number"
                                    value={formData.account_number}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: SAV-001-2025"
                                    className={errors.account_number ? 'error' : ''}
                                />
                                {errors.account_number && (
                                    <span className="error-message">{errors.account_number[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Category <span className="required">*</span></label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleInputChange}
                                    className={errors.category ? 'error' : ''}
                                >
                                    <option value="Tabungan Reguler">Tabungan Reguler</option>
                                    <option value="Tabungan Berjangka">Tabungan Berjangka</option>
                                    <option value="Tabungan Premium">Tabungan Premium</option>
                                </select>
                                {errors.category && (
                                    <span className="error-message">{errors.category[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Balance <span className="required">*</span></label>
                                <input
                                    type="number"
                                    name="balance"
                                    value={formData.balance}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: 1000000"
                                    step="0.01"
                                    min="0"
                                    className={errors.balance ? 'error' : ''}
                                />
                                {errors.balance && (
                                    <span className="error-message">{errors.balance[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Interest Rate (%) <span className="required">*</span></label>
                                <input
                                    type="number"
                                    name="interest_rate"
                                    value={formData.interest_rate}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: 5.5"
                                    step="0.01"
                                    min="0"
                                    max="100"
                                    className={errors.interest_rate ? 'error' : ''}
                                />
                                {errors.interest_rate && (
                                    <span className="error-message">{errors.interest_rate[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Opening Date <span className="required">*</span></label>
                                <input
                                    type="date"
                                    name="opening_date"
                                    value={formData.opening_date}
                                    onChange={handleInputChange}
                                    className={errors.opening_date ? 'error' : ''}
                                />
                                {errors.opening_date && (
                                    <span className="error-message">{errors.opening_date[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Status <span className="required">*</span></label>
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleInputChange}
                                    className={errors.status ? 'error' : ''}
                                >
                                    <option value="active">Active</option>
                                    <option value="dormant">Dormant</option>
                                    <option value="closed">Closed</option>
                                </select>
                                {errors.status && (
                                    <span className="error-message">{errors.status[0]}</span>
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

export default Savings;
