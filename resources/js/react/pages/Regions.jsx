import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Regions() {
    const [regions, setRegions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentRegion, setCurrentRegion] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        description: ''
    });
    const [errors, setErrors] = useState({});
    const [pagination, setPagination] = useState({});

    useEffect(() => {
        fetchRegions();
    }, []);

    const fetchRegions = async (page = 1) => {
        try {
            setLoading(true);
            const response = await axios.get(`/regions?page=${page}`, {
                headers: { 'Accept': 'application/json' }
            });
            setRegions(response.data.data);
            setPagination({
                current_page: response.data.current_page,
                last_page: response.data.last_page,
                total: response.data.total,
                from: response.data.from,
                to: response.data.to
            });
            setLoading(false);
        } catch (error) {
            console.error('Error fetching regions:', error);
            setLoading(false);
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
            if (editMode && currentRegion) {
                await axios.put(`/regions/${currentRegion.id}`, formData);
                alert('Region berhasil diupdate!');
            } else {
                await axios.post('/regions', formData);
                alert('Region berhasil ditambahkan!');
            }
            
            setShowModal(false);
            resetForm();
            fetchRegions(pagination.current_page || 1);
        } catch (error) {
            if (error.response && error.response.data.errors) {
                setErrors(error.response.data.errors);
            } else {
                alert('Terjadi kesalahan!');
            }
        }
    };

    const handleEdit = (region) => {
        setCurrentRegion(region);
        setFormData({
            name: region.name,
            code: region.code,
            description: region.description || ''
        });
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Apakah Anda yakin ingin menghapus region ini?')) return;

        try {
            await axios.delete(`/regions/${id}`);
            alert('Region berhasil dihapus!');
            fetchRegions(pagination.current_page || 1);
        } catch (error) {
            alert('Gagal menghapus region!');
        }
    };

    const handleAdd = () => {
        resetForm();
        setEditMode(false);
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({ name: '', code: '', description: '' });
        setCurrentRegion(null);
        setErrors({});
    };

    const handlePageChange = (page) => {
        fetchRegions(page);
    };

    return (
        <div className="regions-container">
            <div className="regions-header">
                <h2>
                    <i className="fas fa-map-marked-alt"></i> Master Data Wilayah
                </h2>
                <button className="btn-add" onClick={handleAdd}>
                    <i className="fas fa-plus"></i> Tambah Wilayah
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
                                    <th width="15%">Kode</th>
                                    <th width="25%">Nama Region</th>
                                    <th width="35%">Deskripsi</th>
                                    <th width="10%">Main Branches</th>
                                    <th width="10%">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {regions.length > 0 ? (
                                    regions.map((region, index) => (
                                        <tr key={region.id}>
                                            <td>{pagination.from + index}</td>
                                            <td>
                                                <span className="badge badge-primary">{region.code}</span>
                                            </td>
                                            <td><strong>{region.name}</strong></td>
                                            <td>{region.description || '-'}</td>
                                            <td className="text-center">
                                                <span className="badge badge-info">{region.main_branches_count}</span>
                                            </td>
                                            <td className="text-center">
                                                <button 
                                                    className="btn-action btn-edit" 
                                                    onClick={() => handleEdit(region)}
                                                    title="Edit"
                                                >
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                                <button 
                                                    className="btn-action btn-delete" 
                                                    onClick={() => handleDelete(region.id)}
                                                    title="Hapus"
                                                >
                                                    <i className="fas fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="text-center">
                                            Tidak ada data region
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
                                {editMode ? 'Edit Wilayah' : 'Tambah Wilayah Baru'}
                            </h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Kode Region <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="code"
                                    value={formData.code}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: REG-001"
                                    className={errors.code ? 'error' : ''}
                                />
                                {errors.code && (
                                    <span className="error-message">{errors.code[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Nama Region <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: Jawa Barat"
                                    className={errors.name ? 'error' : ''}
                                />
                                {errors.name && (
                                    <span className="error-message">{errors.name[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Deskripsi</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    placeholder="Deskripsi region (opsional)"
                                    rows="4"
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

export default Regions;
