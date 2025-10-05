import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Officers() {
    const [officers, setOfficers] = useState([]);
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentOfficer, setCurrentOfficer] = useState(null);
    const [formData, setFormData] = useState({
        branch_id: '',
        name: '',
        employee_id: '',
        email: '',
        phone: ''
    });
    const [errors, setErrors] = useState({});
    const [pagination, setPagination] = useState({});

    useEffect(() => {
        fetchOfficers();
        fetchBranches();
    }, []);

    const fetchOfficers = async (page = 1) => {
        try {
            setLoading(true);
            const response = await axios.get(`/officers?page=${page}`, {
                headers: { 'Accept': 'application/json' }
            });
            setOfficers(response.data.data);
            setPagination({
                current_page: response.data.current_page,
                last_page: response.data.last_page,
                total: response.data.total,
                from: response.data.from,
                to: response.data.to
            });
            setLoading(false);
        } catch (error) {
            console.error('Error fetching officers:', error);
            setLoading(false);
        }
    };

    const fetchBranches = async () => {
        try {
            const response = await axios.get('/officers/branches');
            setBranches(response.data);
        } catch (error) {
            console.error('Error fetching branches:', error);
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
            if (editMode && currentOfficer) {
                await axios.put(`/officers/${currentOfficer.id}`, formData);
                alert('Officer berhasil diupdate!');
            } else {
                await axios.post('/officers', formData);
                alert('Officer berhasil ditambahkan!');
            }
            
            setShowModal(false);
            resetForm();
            fetchOfficers(pagination.current_page || 1);
        } catch (error) {
            if (error.response && error.response.data.errors) {
                setErrors(error.response.data.errors);
            } else {
                alert('Terjadi kesalahan!');
            }
        }
    };

    const handleEdit = (officer) => {
        setCurrentOfficer(officer);
        setFormData({
            branch_id: officer.branch_id,
            name: officer.name,
            employee_id: officer.employee_id,
            email: officer.email,
            phone: officer.phone || ''
        });
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Apakah Anda yakin ingin menghapus officer ini?')) return;

        try {
            await axios.delete(`/officers/${id}`);
            alert('Officer berhasil dihapus!');
            fetchOfficers(pagination.current_page || 1);
        } catch (error) {
            alert('Gagal menghapus officer!');
        }
    };

    const handleAdd = () => {
        resetForm();
        setEditMode(false);
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({ branch_id: '', name: '', employee_id: '', email: '', phone: '' });
        setCurrentOfficer(null);
        setErrors({});
    };

    const handlePageChange = (page) => {
        fetchOfficers(page);
    };

    return (
        <div className="regions-container">
            <div className="regions-header">
                <h2>
                    <i className="fas fa-user-tie"></i> Master Data Officers
                </h2>
                <button className="btn-add" onClick={handleAdd}>
                    <i className="fas fa-plus"></i> Tambah Officer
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
                                    <th width="4%">No</th>
                                    <th width="10%">Kode</th>
                                    <th width="18%">Nama Officer</th>
                                    <th width="16%">Email</th>
                                    <th width="10%">Telepon</th>
                                    <th width="10%">Region</th>
                                    <th width="12%">Main Branch</th>
                                    <th width="12%">Branch</th>
                                    <th width="5%">Customers</th>
                                    <th width="8%">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {officers.length > 0 ? (
                                    officers.map((officer, index) => (
                                        <tr key={officer.id}>
                                            <td>{pagination.from + index}</td>
                                            <td>
                                                <span className="badge badge-primary">{officer.employee_id}</span>
                                            </td>
                                            <td><strong>{officer.name}</strong></td>
                                            <td>{officer.email}</td>
                                            <td>{officer.phone || '-'}</td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#e74c3c', color: 'white', fontSize: '0.75rem'}}>
                                                    {officer.branch?.main_branch?.region?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#9b59b6', color: 'white', fontSize: '0.75rem'}}>
                                                    {officer.branch?.main_branch?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#3498db', color: 'white', fontSize: '0.75rem'}}>
                                                    {officer.branch?.name || '-'}
                                                </span>
                                            </td>
                                            <td className="text-center">
                                                <span className="badge badge-info">{officer.customers_count}</span>
                                            </td>
                                            <td className="text-center">
                                                <button 
                                                    className="btn-action btn-edit" 
                                                    onClick={() => handleEdit(officer)}
                                                    title="Edit"
                                                >
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                                <button 
                                                    className="btn-action btn-delete" 
                                                    onClick={() => handleDelete(officer.id)}
                                                    title="Hapus"
                                                >
                                                    <i className="fas fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="10" className="text-center">
                                            Tidak ada data officer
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
                                {editMode ? 'Edit Officer' : 'Tambah Officer Baru'}
                            </h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Branch <span className="required">*</span></label>
                                <select
                                    name="branch_id"
                                    value={formData.branch_id}
                                    onChange={handleInputChange}
                                    className={errors.branch_id ? 'error' : ''}
                                >
                                    <option value="">Pilih Branch</option>
                                    {branches.map(branch => (
                                        <option key={branch.id} value={branch.id}>
                                            {branch.code} - {branch.name} ({branch.main_branch?.name} - {branch.main_branch?.region?.name})
                                        </option>
                                    ))}
                                </select>
                                {errors.branch_id && (
                                    <span className="error-message">{errors.branch_id[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Kode Officer <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="employee_id"
                                    value={formData.employee_id}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: OFF-001"
                                    className={errors.employee_id ? 'error' : ''}
                                />
                                {errors.employee_id && (
                                    <span className="error-message">{errors.employee_id[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Nama Officer <span className="required">*</span></label>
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
                                <label>Email <span className="required">*</span></label>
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
                                <label>Telepon</label>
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

export default Officers;
