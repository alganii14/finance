import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Customers() {
    const [customers, setCustomers] = useState([]);
    const [officers, setOfficers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentCustomer, setCurrentCustomer] = useState(null);
    const [formData, setFormData] = useState({
        officer_id: '',
        customer_id: '',
        name: '',
        email: '',
        phone: '',
        address: '',
        date_of_birth: '',
        customer_type: 'individual'
    });
    const [errors, setErrors] = useState({});
    const [pagination, setPagination] = useState({});

    useEffect(() => {
        fetchCustomers();
        fetchOfficers();
    }, []);

    const fetchCustomers = async (page = 1) => {
        try {
            setLoading(true);
            const response = await axios.get(`/customers?page=${page}`, {
                headers: { 'Accept': 'application/json' }
            });
            setCustomers(response.data.data);
            setPagination({
                current_page: response.data.current_page,
                last_page: response.data.last_page,
                total: response.data.total,
                from: response.data.from,
                to: response.data.to
            });
            setLoading(false);
        } catch (error) {
            console.error('Error fetching customers:', error);
            setLoading(false);
        }
    };

    const fetchOfficers = async () => {
        try {
            const response = await axios.get('/customers/officers');
            setOfficers(response.data);
        } catch (error) {
            console.error('Error fetching officers:', error);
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
            if (editMode && currentCustomer) {
                await axios.put(`/customers/${currentCustomer.id}`, formData);
                alert('Customer berhasil diupdate!');
            } else {
                await axios.post('/customers', formData);
                alert('Customer berhasil ditambahkan!');
            }
            
            setShowModal(false);
            resetForm();
            fetchCustomers(pagination.current_page || 1);
        } catch (error) {
            if (error.response && error.response.data.errors) {
                setErrors(error.response.data.errors);
            } else {
                alert('Terjadi kesalahan!');
            }
        }
    };

    const handleEdit = (customer) => {
        setCurrentCustomer(customer);
        setFormData({
            officer_id: customer.officer_id,
            customer_id: customer.customer_id,
            name: customer.name,
            email: customer.email || '',
            phone: customer.phone,
            address: customer.address || '',
            date_of_birth: customer.date_of_birth || '',
            customer_type: customer.customer_type
        });
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Apakah Anda yakin ingin menghapus customer ini?')) return;

        try {
            await axios.delete(`/customers/${id}`);
            alert('Customer berhasil dihapus!');
            fetchCustomers(pagination.current_page || 1);
        } catch (error) {
            alert('Gagal menghapus customer!');
        }
    };

    const handleAdd = () => {
        resetForm();
        setEditMode(false);
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({ 
            officer_id: '', 
            customer_id: '', 
            name: '', 
            email: '', 
            phone: '', 
            address: '', 
            date_of_birth: '', 
            customer_type: 'individual' 
        });
        setCurrentCustomer(null);
        setErrors({});
    };

    const handlePageChange = (page) => {
        fetchCustomers(page);
    };

    return (
        <div className="regions-container">
            <div className="regions-header">
                <h2>
                    <i className="fas fa-users"></i> Master Data Nasabah
                </h2>
                <button className="btn-add" onClick={handleAdd}>
                    <i className="fas fa-plus"></i> Tambah Nasabah
                </button>
            </div>

            {loading ? (
                <div className="loading">Loading...</div>
            ) : (
                <>
                    <div className="regions-table" style={{ overflowX: 'auto', width: '100%' }}>
                        <table style={{ minWidth: '1600px', width: '100%' }}>
                            <thead>
                                <tr>
                                    <th style={{ minWidth: '50px' }}>No</th>
                                    <th style={{ minWidth: '130px' }}>Customer ID</th>
                                    <th style={{ minWidth: '180px' }}>Nama Customer</th>
                                    <th style={{ minWidth: '150px' }}>Email</th>
                                    <th style={{ minWidth: '130px' }}>Phone</th>
                                    <th style={{ minWidth: '100px' }}>Type</th>
                                    <th style={{ minWidth: '120px' }}>Officer</th>
                                    <th style={{ minWidth: '120px' }}>Branch</th>
                                    <th style={{ minWidth: '130px' }}>Main Branch</th>
                                    <th style={{ minWidth: '100px' }}>Region</th>
                                    <th style={{ minWidth: '80px' }}>Savings</th>
                                    <th style={{ minWidth: '100px' }}>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {customers.length > 0 ? (
                                    customers.map((customer, index) => (
                                        <tr key={customer.id}>
                                            <td>{pagination.from + index}</td>
                                            <td>
                                                <span className="badge badge-primary">{customer.customer_id}</span>
                                            </td>
                                            <td><strong>{customer.name}</strong></td>
                                            <td>{customer.email || '-'}</td>
                                            <td>{customer.phone}</td>
                                            <td>
                                                <span className={`badge ${customer.customer_type === 'individual' ? 'badge-info' : 'badge-primary'}`}>
                                                    {customer.customer_type === 'individual' ? 'Individual' : 'Corporate'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#f39c12', color: 'white', fontSize: '0.75rem'}}>
                                                    {customer.officer?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#3498db', color: 'white', fontSize: '0.75rem'}}>
                                                    {customer.officer?.branch?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#9b59b6', color: 'white', fontSize: '0.75rem'}}>
                                                    {customer.officer?.branch?.main_branch?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#e74c3c', color: 'white', fontSize: '0.75rem'}}>
                                                    {customer.officer?.branch?.main_branch?.region?.name || '-'}
                                                </span>
                                            </td>
                                            <td className="text-center">
                                                <span className="badge badge-info">{customer.savings_count}</span>
                                            </td>
                                            <td className="text-center">
                                                <button 
                                                    className="btn-action btn-edit" 
                                                    onClick={() => handleEdit(customer)}
                                                    title="Edit"
                                                >
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                                <button 
                                                    className="btn-action btn-delete" 
                                                    onClick={() => handleDelete(customer.id)}
                                                    title="Hapus"
                                                >
                                                    <i className="fas fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="12" className="text-center">
                                            Tidak ada data customer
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
                                {editMode ? 'Edit Nasabah' : 'Tambah Nasabah Baru'}
                            </h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Officer <span className="required">*</span></label>
                                <select
                                    name="officer_id"
                                    value={formData.officer_id}
                                    onChange={handleInputChange}
                                    className={errors.officer_id ? 'error' : ''}
                                >
                                    <option value="">Pilih Officer</option>
                                    {officers.map(officer => (
                                        <option key={officer.id} value={officer.id}>
                                            {officer.employee_id} - {officer.name} ({officer.branch?.name})
                                        </option>
                                    ))}
                                </select>
                                {errors.officer_id && (
                                    <span className="error-message">{errors.officer_id[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Customer ID <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="customer_id"
                                    value={formData.customer_id}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: CUST-001"
                                    className={errors.customer_id ? 'error' : ''}
                                />
                                {errors.customer_id && (
                                    <span className="error-message">{errors.customer_id[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Nama Customer <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: John Doe"
                                    className={errors.name ? 'error' : ''}
                                />
                                {errors.name && (
                                    <span className="error-message">{errors.name[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Customer Type <span className="required">*</span></label>
                                <select
                                    name="customer_type"
                                    value={formData.customer_type}
                                    onChange={handleInputChange}
                                    className={errors.customer_type ? 'error' : ''}
                                >
                                    <option value="individual">Individual</option>
                                    <option value="corporate">Corporate</option>
                                </select>
                                {errors.customer_type && (
                                    <span className="error-message">{errors.customer_type[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: john@example.com"
                                    className={errors.email ? 'error' : ''}
                                />
                                {errors.email && (
                                    <span className="error-message">{errors.email[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Phone <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: 081234567890"
                                    className={errors.phone ? 'error' : ''}
                                />
                                {errors.phone && (
                                    <span className="error-message">{errors.phone[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Tanggal Lahir</label>
                                <input
                                    type="date"
                                    name="date_of_birth"
                                    value={formData.date_of_birth}
                                    onChange={handleInputChange}
                                    className={errors.date_of_birth ? 'error' : ''}
                                />
                                {errors.date_of_birth && (
                                    <span className="error-message">{errors.date_of_birth[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Alamat</label>
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    placeholder="Alamat lengkap (opsional)"
                                    rows="3"
                                    className={errors.address ? 'error' : ''}
                                ></textarea>
                                {errors.address && (
                                    <span className="error-message">{errors.address[0]}</span>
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

export default Customers;
