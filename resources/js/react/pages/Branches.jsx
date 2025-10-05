import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Branches() {
    const [branches, setBranches] = useState([]);
    const [mainBranches, setMainBranches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentBranch, setCurrentBranch] = useState(null);
    const [formData, setFormData] = useState({
        main_branch_id: '',
        name: '',
        code: '',
        address: '',
        phone: ''
    });
    const [errors, setErrors] = useState({});
    const [pagination, setPagination] = useState({});

    useEffect(() => {
        fetchBranches();
        fetchMainBranches();
    }, []);

    const fetchBranches = async (page = 1) => {
        try {
            setLoading(true);
            const response = await axios.get(`/branches?page=${page}`, {
                headers: { 'Accept': 'application/json' }
            });
            setBranches(response.data.data);
            setPagination({
                current_page: response.data.current_page,
                last_page: response.data.last_page,
                total: response.data.total,
                from: response.data.from,
                to: response.data.to
            });
            setLoading(false);
        } catch (error) {
            console.error('Error fetching branches:', error);
            setLoading(false);
        }
    };

    const fetchMainBranches = async () => {
        try {
            const response = await axios.get('/branches/main-branches');
            setMainBranches(response.data);
        } catch (error) {
            console.error('Error fetching main branches:', error);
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
            if (editMode && currentBranch) {
                await axios.put(`/branches/${currentBranch.id}`, formData);
                alert('Branch berhasil diupdate!');
            } else {
                await axios.post('/branches', formData);
                alert('Branch berhasil ditambahkan!');
            }
            
            setShowModal(false);
            resetForm();
            fetchBranches(pagination.current_page || 1);
        } catch (error) {
            if (error.response && error.response.data.errors) {
                setErrors(error.response.data.errors);
            } else {
                alert('Terjadi kesalahan!');
            }
        }
    };

    const handleEdit = (branch) => {
        setCurrentBranch(branch);
        setFormData({
            main_branch_id: branch.main_branch_id,
            name: branch.name,
            code: branch.code,
            address: branch.address || '',
            phone: branch.phone || ''
        });
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Apakah Anda yakin ingin menghapus branch ini?')) return;

        try {
            await axios.delete(`/branches/${id}`);
            alert('Branch berhasil dihapus!');
            fetchBranches(pagination.current_page || 1);
        } catch (error) {
            alert('Gagal menghapus branch!');
        }
    };

    const handleAdd = () => {
        resetForm();
        setEditMode(false);
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({ main_branch_id: '', name: '', code: '', address: '', phone: '' });
        setCurrentBranch(null);
        setErrors({});
    };

    const handlePageChange = (page) => {
        fetchBranches(page);
    };

    return (
        <div className="regions-container">
            <div className="regions-header">
                <h2>
                    <i className="fas fa-store"></i> Master Data Branches
                </h2>
                <button className="btn-add" onClick={handleAdd}>
                    <i className="fas fa-plus"></i> Tambah Branch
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
                                    <th width="5%">No</th>
                                    <th width="10%">Kode</th>
                                    <th width="12%">Region</th>
                                    <th width="15%">Main Branch</th>
                                    <th width="18%">Nama Branch</th>
                                    <th width="20%">Alamat</th>
                                    <th width="10%">Telepon</th>
                                    <th width="5%">Officers</th>
                                    <th width="5%">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {branches.length > 0 ? (
                                    branches.map((branch, index) => (
                                        <tr key={branch.id}>
                                            <td>{pagination.from + index}</td>
                                            <td>
                                                <span className="badge badge-primary">{branch.code}</span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#e74c3c', color: 'white', fontSize: '0.75rem'}}>
                                                    {branch.main_branch?.region?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#9b59b6', color: 'white'}}>
                                                    {branch.main_branch?.name || '-'}
                                                </span>
                                            </td>
                                            <td><strong>{branch.name}</strong></td>
                                            <td>{branch.address || '-'}</td>
                                            <td>{branch.phone || '-'}</td>
                                            <td className="text-center">
                                                <span className="badge badge-info">{branch.officers_count}</span>
                                            </td>
                                            <td className="text-center">
                                                <button 
                                                    className="btn-action btn-edit" 
                                                    onClick={() => handleEdit(branch)}
                                                    title="Edit"
                                                >
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                                <button 
                                                    className="btn-action btn-delete" 
                                                    onClick={() => handleDelete(branch.id)}
                                                    title="Hapus"
                                                >
                                                    <i className="fas fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="9" className="text-center">
                                            Tidak ada data branch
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
                                {editMode ? 'Edit Branch' : 'Tambah Branch Baru'}
                            </h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Main Branch <span className="required">*</span></label>
                                <select
                                    name="main_branch_id"
                                    value={formData.main_branch_id}
                                    onChange={handleInputChange}
                                    className={errors.main_branch_id ? 'error' : ''}
                                >
                                    <option value="">Pilih Main Branch</option>
                                    {mainBranches.map(mb => (
                                        <option key={mb.id} value={mb.id}>
                                            {mb.code} - {mb.name} ({mb.region?.name})
                                        </option>
                                    ))}
                                </select>
                                {errors.main_branch_id && (
                                    <span className="error-message">{errors.main_branch_id[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Kode Branch <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="code"
                                    value={formData.code}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: BR-001"
                                    className={errors.code ? 'error' : ''}
                                />
                                {errors.code && (
                                    <span className="error-message">{errors.code[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Nama Branch <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: Cabang Sudirman"
                                    className={errors.name ? 'error' : ''}
                                />
                                {errors.name && (
                                    <span className="error-message">{errors.name[0]}</span>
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

                            <div className="form-group">
                                <label>Telepon</label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: 021-12345678"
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

export default Branches;
