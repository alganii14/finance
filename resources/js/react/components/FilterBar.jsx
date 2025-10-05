import React, { useState, useEffect } from 'react';
import axios from 'axios';

function FilterBar({ onFilterChange, filters }) {
    const [regions, setRegions] = useState([]);
    const [mainBranches, setMainBranches] = useState([]);
    const [branches, setBranches] = useState([]);
    const [officers, setOfficers] = useState([]);

    useEffect(() => {
        loadRegions();
    }, []);

    useEffect(() => {
        if (filters.region_id) {
            loadMainBranches(filters.region_id);
        } else {
            setMainBranches([]);
            setBranches([]);
            setOfficers([]);
        }
    }, [filters.region_id]);

    useEffect(() => {
        if (filters.main_branch_id) {
            loadBranches(filters.main_branch_id);
        } else {
            setBranches([]);
            setOfficers([]);
        }
    }, [filters.main_branch_id]);

    useEffect(() => {
        if (filters.branch_id) {
            loadOfficers(filters.branch_id);
        } else {
            setOfficers([]);
        }
    }, [filters.branch_id]);

    const loadRegions = async () => {
        try {
            const response = await axios.get('/api/dashboard/regions');
            setRegions(response.data);
        } catch (error) {
            console.error('Error loading regions:', error);
        }
    };

    const loadMainBranches = async (regionId) => {
        try {
            const response = await axios.get(`/api/dashboard/main-branches?region_id=${regionId}`);
            setMainBranches(response.data);
        } catch (error) {
            console.error('Error loading main branches:', error);
        }
    };

    const loadBranches = async (mainBranchId) => {
        try {
            const response = await axios.get(`/api/dashboard/branches?main_branch_id=${mainBranchId}`);
            setBranches(response.data);
        } catch (error) {
            console.error('Error loading branches:', error);
        }
    };

    const loadOfficers = async (branchId) => {
        try {
            const response = await axios.get(`/api/dashboard/officers?branch_id=${branchId}`);
            setOfficers(response.data);
        } catch (error) {
            console.error('Error loading officers:', error);
        }
    };

    const handleRegionChange = (e) => {
        const value = e.target.value;
        onFilterChange({
            region_id: value,
            main_branch_id: '',
            branch_id: '',
            officer_id: ''
        });
    };

    const handleMainBranchChange = (e) => {
        const value = e.target.value;
        onFilterChange({
            ...filters,
            main_branch_id: value,
            branch_id: '',
            officer_id: ''
        });
    };

    const handleBranchChange = (e) => {
        const value = e.target.value;
        onFilterChange({
            ...filters,
            branch_id: value,
            officer_id: ''
        });
    };

    const handleOfficerChange = (e) => {
        const value = e.target.value;
        onFilterChange({
            ...filters,
            officer_id: value
        });
    };

    const handleApplyFilters = () => {
        // Trigger refresh by updating filters (already handled in Dashboard useEffect)
        onFilterChange({ ...filters });
    };

    return (
        <div className="filter-bar" style={{ 
            width: '100%', 
            boxSizing: 'border-box',
            overflowX: 'hidden' 
        }}>
            <div className="filter-group" style={{ width: '100%' }}>
                <label>Wilayah:</label>
                <select value={filters.region_id} onChange={handleRegionChange}>
                    <option value="">Semua Wilayah</option>
                    {regions.map(region => (
                        <option key={region.id} value={region.id}>{region.name}</option>
                    ))}
                </select>
            </div>

            <div className="filter-group" style={{ width: '100%' }}>
                <label>Kantor Pusat:</label>
                <select 
                    value={filters.main_branch_id} 
                    onChange={handleMainBranchChange}
                    disabled={!filters.region_id}
                >
                    <option value="">Semua Kantor Pusat</option>
                    {mainBranches.map(mb => (
                        <option key={mb.id} value={mb.id}>{mb.name}</option>
                    ))}
                </select>
            </div>

            <div className="filter-group" style={{ width: '100%' }}>
                <label>Cabang:</label>
                <select 
                    value={filters.branch_id} 
                    onChange={handleBranchChange}
                    disabled={!filters.main_branch_id}
                >
                    <option value="">Semua Cabang</option>
                    {branches.map(branch => (
                        <option key={branch.id} value={branch.id}>{branch.name}</option>
                    ))}
                </select>
            </div>

            <div className="filter-group" style={{ width: '100%' }}>
                <label>Pegawai:</label>
                <select 
                    value={filters.officer_id} 
                    onChange={handleOfficerChange}
                    disabled={!filters.branch_id}
                >
                    <option value="">Semua Pegawai</option>
                    {officers.map(officer => (
                        <option key={officer.id} value={officer.id}>{officer.name}</option>
                    ))}
                </select>
            </div>

            <button 
                className="filter-apply-btn" 
                onClick={handleApplyFilters}
                style={{ width: '100%' }}
            >
                Terapkan Filter
            </button>
        </div>
    );
}

export default FilterBar;
