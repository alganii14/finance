import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Pipelines() {
    const [pipelines, setPipelines] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [officers, setOfficers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentPipeline, setCurrentPipeline] = useState(null);
    const [formData, setFormData] = useState({
        customer_id: '',
        officer_id: '',
        potential_product: '',
        estimated_value: '',
        stage: 'lead',
        probability: 50,
        expected_close_date: '',
        notes: ''
    });
    const [errors, setErrors] = useState({});
    const [pagination, setPagination] = useState({});

    useEffect(() => {
        fetchPipelines();
        fetchCustomers();
        fetchOfficers();
    }, []);

    const fetchPipelines = async (page = 1) => {
        try {
            setLoading(true);
            const response = await axios.get(`/pipelines?page=${page}`, {
                headers: { 'Accept': 'application/json' }
            });
            setPipelines(response.data.data);
            setPagination({
                current_page: response.data.current_page,
                last_page: response.data.last_page,
                total: response.data.total,
                from: response.data.from,
                to: response.data.to
            });
            setLoading(false);
        } catch (error) {
            console.error('Error fetching pipelines:', error);
            setLoading(false);
        }
    };

    const fetchCustomers = async () => {
        try {
            const response = await axios.get('/pipelines/customers');
            setCustomers(response.data);
        } catch (error) {
            console.error('Error fetching customers:', error);
        }
    };

    const fetchOfficers = async () => {
        try {
            const response = await axios.get('/pipelines/officers');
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

    const handleStageChange = (e) => {
        const stage = e.target.value;
        let probability = 50;
        
        switch(stage) {
            case 'lead': probability = 10; break;
            case 'prospect': probability = 25; break;
            case 'negotiation': probability = 50; break;
            case 'proposal': probability = 75; break;
            case 'won': probability = 100; break;
            case 'lost': probability = 0; break;
        }
        
        setFormData({ ...formData, stage: stage, probability: probability });
        if (errors.stage) {
            setErrors({ ...errors, stage: '' });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});

        try {
            if (editMode && currentPipeline) {
                await axios.put(`/pipelines/${currentPipeline.id}`, formData);
                alert('Pipeline berhasil diupdate!');
            } else {
                await axios.post('/pipelines', formData);
                alert('Pipeline berhasil ditambahkan!');
            }
            
            setShowModal(false);
            resetForm();
            fetchPipelines(pagination.current_page || 1);
        } catch (error) {
            if (error.response && error.response.data.errors) {
                setErrors(error.response.data.errors);
            } else {
                alert('Terjadi kesalahan!');
            }
        }
    };

    const handleEdit = (pipeline) => {
        setCurrentPipeline(pipeline);
        setFormData({
            customer_id: pipeline.customer_id,
            officer_id: pipeline.officer_id,
            potential_product: pipeline.potential_product,
            estimated_value: pipeline.estimated_value,
            stage: pipeline.stage,
            probability: pipeline.probability,
            expected_close_date: pipeline.expected_close_date || '',
            notes: pipeline.notes || ''
        });
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Apakah Anda yakin ingin menghapus pipeline ini?')) return;

        try {
            await axios.delete(`/pipelines/${id}`);
            alert('Pipeline berhasil dihapus!');
            fetchPipelines(pagination.current_page || 1);
        } catch (error) {
            alert('Gagal menghapus pipeline!');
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
            officer_id: '', 
            potential_product: '', 
            estimated_value: '', 
            stage: 'lead', 
            probability: 50, 
            expected_close_date: '', 
            notes: '' 
        });
        setCurrentPipeline(null);
        setErrors({});
    };

    const handlePageChange = (page) => {
        fetchPipelines(page);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const getStageColor = (stage) => {
        switch(stage) {
            case 'lead': return '#95a5a6';
            case 'prospect': return '#3498db';
            case 'negotiation': return '#f39c12';
            case 'proposal': return '#9b59b6';
            case 'won': return '#27ae60';
            case 'lost': return '#e74c3c';
            default: return '#95a5a6';
        }
    };

    const getStageIcon = (stage) => {
        switch(stage) {
            case 'lead': return '🎯';
            case 'prospect': return '👤';
            case 'negotiation': return '💬';
            case 'proposal': return '📋';
            case 'won': return '🏆';
            case 'lost': return '❌';
            default: return '📊';
        }
    };

    return (
        <div className="regions-container">
            <div className="regions-header">
                <h2>
                    <i className="fas fa-funnel-dollar"></i> Master Data Pipeline
                </h2>
                <button className="btn-add" onClick={handleAdd}>
                    <i className="fas fa-plus"></i> Tambah Pipeline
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
                                    <th style={{ minWidth: '150px' }}>Customer</th>
                                    <th style={{ minWidth: '120px' }}>Officer</th>
                                    <th style={{ minWidth: '150px' }}>Product</th>
                                    <th style={{ minWidth: '130px' }}>Est. Value</th>
                                    <th style={{ minWidth: '120px' }}>Stage</th>
                                    <th style={{ minWidth: '100px' }}>Probability</th>
                                    <th style={{ minWidth: '120px' }}>Expected Close</th>
                                    <th style={{ minWidth: '110px' }}>Branch</th>
                                    <th style={{ minWidth: '130px' }}>Main Branch</th>
                                    <th style={{ minWidth: '100px' }}>Region</th>
                                    <th style={{ minWidth: '150px' }}>Notes</th>
                                    <th style={{ minWidth: '100px' }}>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pipelines.length > 0 ? (
                                    pipelines.map((pipeline, index) => (
                                        <tr key={pipeline.id}>
                                            <td>{pagination.from + index}</td>
                                            <td>
                                                <strong>{pipeline.customer?.name}</strong>
                                                <br />
                                                <small style={{color: '#666'}}>{pipeline.customer?.customer_id}</small>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#f39c12', color: 'white', fontSize: '0.75rem'}}>
                                                    {pipeline.officer?.name || '-'}
                                                </span>
                                            </td>
                                            <td><strong>{pipeline.potential_product}</strong></td>
                                            <td style={{textAlign: 'right'}}>
                                                <strong style={{color: '#27ae60'}}>{formatCurrency(pipeline.estimated_value)}</strong>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: getStageColor(pipeline.stage), color: 'white'}}>
                                                    {getStageIcon(pipeline.stage)} {pipeline.stage}
                                                </span>
                                            </td>
                                            <td className="text-center">
                                                <div style={{
                                                    width: '100%',
                                                    backgroundColor: '#ecf0f1',
                                                    borderRadius: '4px',
                                                    overflow: 'hidden',
                                                    height: '20px',
                                                    position: 'relative'
                                                }}>
                                                    <div style={{
                                                        width: `${pipeline.probability}%`,
                                                        backgroundColor: pipeline.probability >= 75 ? '#27ae60' : pipeline.probability >= 50 ? '#f39c12' : '#e74c3c',
                                                        height: '100%',
                                                        transition: 'width 0.3s'
                                                    }}></div>
                                                    <span style={{
                                                        position: 'absolute',
                                                        top: '50%',
                                                        left: '50%',
                                                        transform: 'translate(-50%, -50%)',
                                                        fontSize: '0.75rem',
                                                        fontWeight: 'bold',
                                                        color: '#2c3e50'
                                                    }}>
                                                        {pipeline.probability}%
                                                    </span>
                                                </div>
                                            </td>
                                            <td>
                                                {pipeline.expected_close_date ? 
                                                    new Date(pipeline.expected_close_date).toLocaleDateString('id-ID', {
                                                        day: '2-digit',
                                                        month: 'short',
                                                        year: 'numeric'
                                                    }) : '-'
                                                }
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#3498db', color: 'white', fontSize: '0.7rem'}}>
                                                    {pipeline.officer?.branch?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#9b59b6', color: 'white', fontSize: '0.7rem'}}>
                                                    {pipeline.officer?.branch?.main_branch?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge" style={{backgroundColor: '#e74c3c', color: 'white', fontSize: '0.7rem'}}>
                                                    {pipeline.officer?.branch?.main_branch?.region?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <small style={{fontSize: '0.75rem'}}>
                                                    {pipeline.notes ? pipeline.notes.substring(0, 50) + '...' : '-'}
                                                </small>
                                            </td>
                                            <td className="text-center">
                                                <button 
                                                    className="btn-action btn-edit" 
                                                    onClick={() => handleEdit(pipeline)}
                                                    title="Edit"
                                                >
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                                <button 
                                                    className="btn-action btn-delete" 
                                                    onClick={() => handleDelete(pipeline.id)}
                                                    title="Hapus"
                                                >
                                                    <i className="fas fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="13" className="text-center">
                                            Tidak ada data pipeline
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
                                {editMode ? 'Edit Pipeline' : 'Tambah Pipeline Baru'}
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
                                <label>Potential Product <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="potential_product"
                                    value={formData.potential_product}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: Savings Account Type A"
                                    className={errors.potential_product ? 'error' : ''}
                                />
                                {errors.potential_product && (
                                    <span className="error-message">{errors.potential_product[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Estimated Value <span className="required">*</span></label>
                                <input
                                    type="number"
                                    name="estimated_value"
                                    value={formData.estimated_value}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: 5000000"
                                    step="0.01"
                                    min="0"
                                    className={errors.estimated_value ? 'error' : ''}
                                />
                                {errors.estimated_value && (
                                    <span className="error-message">{errors.estimated_value[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Stage <span className="required">*</span></label>
                                <select
                                    name="stage"
                                    value={formData.stage}
                                    onChange={handleStageChange}
                                    className={errors.stage ? 'error' : ''}
                                >
                                    <option value="lead">🎯 Lead (10%)</option>
                                    <option value="prospect">👤 Prospect (25%)</option>
                                    <option value="negotiation">💬 Negotiation (50%)</option>
                                    <option value="proposal">📋 Proposal (75%)</option>
                                    <option value="won">🏆 Won (100%)</option>
                                    <option value="lost">❌ Lost (0%)</option>
                                </select>
                                {errors.stage && (
                                    <span className="error-message">{errors.stage[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Probability (%) <span className="required">*</span></label>
                                <input
                                    type="number"
                                    name="probability"
                                    value={formData.probability}
                                    onChange={handleInputChange}
                                    placeholder="0-100"
                                    min="0"
                                    max="100"
                                    className={errors.probability ? 'error' : ''}
                                />
                                <div style={{
                                    width: '100%',
                                    height: '8px',
                                    backgroundColor: '#ecf0f1',
                                    borderRadius: '4px',
                                    marginTop: '8px',
                                    overflow: 'hidden'
                                }}>
                                    <div style={{
                                        width: `${formData.probability}%`,
                                        height: '100%',
                                        backgroundColor: formData.probability >= 75 ? '#27ae60' : formData.probability >= 50 ? '#f39c12' : '#e74c3c',
                                        transition: 'width 0.3s, background-color 0.3s'
                                    }}></div>
                                </div>
                                {errors.probability && (
                                    <span className="error-message">{errors.probability[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Expected Close Date</label>
                                <input
                                    type="date"
                                    name="expected_close_date"
                                    value={formData.expected_close_date}
                                    onChange={handleInputChange}
                                    className={errors.expected_close_date ? 'error' : ''}
                                />
                                {errors.expected_close_date && (
                                    <span className="error-message">{errors.expected_close_date[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Notes</label>
                                <textarea
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleInputChange}
                                    placeholder="Catatan atau keterangan tambahan (opsional)"
                                    rows="4"
                                    className={errors.notes ? 'error' : ''}
                                ></textarea>
                                {errors.notes && (
                                    <span className="error-message">{errors.notes[0]}</span>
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

export default Pipelines;
