import React, { useState, useEffect } from 'react';
import axios from 'axios';

function MainBranches() {
    const [mainBranches, setMainBranches] = useState([]);
    const [regions, setRegions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentMainBranch, setCurrentMainBranch] = useState(null);
    const [formData, setFormData] = useState({
        region_id: '',
        name: '',
        code: '',
        address: '',
        phone: ''
    });
    const [errors, setErrors] = useState({});
    const [pagination, setPagination] = useState({});

    useEffect(() => {
        fetchMainBranches();
        fetchRegions();
    }, []);

    const fetchMainBranches = async (page = 1) => {
        try {
            setLoading(true);
            const response = await axios.get(`/main-branches?page=${page}`, {
                headers: { 'Accept': 'application/json' }
            });
            setMainBranches(response.data.data);
            setPagination({
                current_page: response.data.current_page,
                last_page: response.data.last_page,
                total: response.data.total,
                from: response.data.from,
                to: response.data.to
            });
            setLoading(false);
        } catch (error) {
            console.error('Error fetching main branches:', error);
            setLoading(false);
        }
    };

    const fetchRegions = async () => {
        try {
            const response = await axios.get('/main-branches/regions');
            setRegions(response.data);
        } catch (error) {
            console.error('Error fetching regions:', error);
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
            if (editMode && currentMainBranch) {
                await axios.put(`/main-branches/${currentMainBranch.id}`, formData);
                alert('Main Branch berhasil diupdate!');
            } else {
                await axios.post('/main-branches', formData);
                alert('Main Branch berhasil ditambahkan!');
            }
            
            setShowModal(false);
            resetForm();
            fetchMainBranches(pagination.current_page || 1);
        } catch (error) {
            if (error.response && error.response.data.errors) {
                setErrors(error.response.data.errors);
            } else {
                alert('Terjadi kesalahan!');
            }
        }
    };

    const handleEdit = (mainBranch) => {
        setCurrentMainBranch(mainBranch);
        setFormData({
            region_id: mainBranch.region_id,
            name: mainBranch.name,
            code: mainBranch.code,
            address: mainBranch.address || '',
            phone: mainBranch.phone || ''
        });
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Apakah Anda yakin ingin menghapus main branch ini?')) return;

        try {
            await axios.delete(`/main-branches/${id}`);
            alert('Main Branch berhasil dihapus!');
            fetchMainBranches(pagination.current_page || 1);
        } catch (error) {
            alert('Gagal menghapus main branch!');
        }
    };

    const handleAdd = () => {
        resetForm();
        setEditMode(false);
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({ region_id: '', name: '', code: '', address: '', phone: '' });
        setCurrentMainBranch(null);
        setErrors({});
    };

    const handlePageChange = (page) => {
        fetchMainBranches(page);
    };

    return (
        <div className="regions-container">
            <div className="regions-header">
                <h2>
                    <i className="fas fa-building"></i> Master Data Kantor Pusat
                </h2>
                <button className="btn-add" onClick={handleAdd}>
                    <i className="fas fa-plus"></i> Tambah Kantor Pusat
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
                                    <th width="12%">Kode</th>
                                    <th width="15%">Region</th>
                                    <th width="20%">Nama Main Branch</th>
                                    <th width="25%">Alamat</th>
                                    <th width="12%">Telepon</th>
                                    <th width="8%">Branches</th>
                                    <th width="8%">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {mainBranches.length > 0 ? (
                                    mainBranches.map((mainBranch, index) => (
                                        <tr key={mainBranch.id}>
                                            <td>{pagination.from + index}</td>
                                            <td>
                                                <span className="badge badge-primary">{mainBranch.code}</span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#e74c3c', color: 'white'}}>
                                                    {mainBranch.region?.name || '-'}
                                                </span>
                                            </td>
                                            <td><strong>{mainBranch.name}</strong></td>
                                            <td>{mainBranch.address || '-'}</td>
                                            <td>{mainBranch.phone || '-'}</td>
                                            <td className="text-center">
                                                <span className="badge badge-info">{mainBranch.branches_count}</span>
                                            </td>
                                            <td className="text-center">
                                                <button 
                                                    className="btn-action btn-edit" 
                                                    onClick={() => handleEdit(mainBranch)}
                                                    title="Edit"
                                                >
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                                <button 
                                                    className="btn-action btn-delete" 
                                                    onClick={() => handleDelete(mainBranch.id)}
                                                    title="Hapus"
                                                >
                                                    <i className="fas fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="8" className="text-center">
                                            Tidak ada data main branch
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
                                {editMode ? 'Edit Kantor Pusat' : 'Tambah Kantor Pusat Baru'}
                            </h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Region <span className="required">*</span></label>
                                <select
                                    name="region_id"
                                    value={formData.region_id}
                                    onChange={handleInputChange}
                                    className={errors.region_id ? 'error' : ''}
                                >
                                    <option value="">Pilih Region</option>
                                    {regions.map(region => (
                                        <option key={region.id} value={region.id}>
                                            {region.code} - {region.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.region_id && (
                                    <span className="error-message">{errors.region_id[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Kode Main Branch <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="code"
                                    value={formData.code}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: MB-001"
                                    className={errors.code ? 'error' : ''}
                                />
                                {errors.code && (
                                    <span className="error-message">{errors.code[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Nama Main Branch <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: Cabang Utama Jakarta"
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

export default MainBranches;
