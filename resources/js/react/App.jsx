import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import Regions from './pages/Regions';
import MainBranches from './pages/MainBranches';
import Branches from './pages/Branches';
import Officers from './pages/Officers';
import Customers from './pages/Customers';
import Savings from './pages/Savings';
import Transactions from './pages/Transactions';
import Pipelines from './pages/Pipelines';
import Settings from './pages/Settings';
import Layout from './components/Layout';

function App() {
    return (
        <Layout>
            <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/regions" element={<Regions />} />
                <Route path="/main-branches" element={<MainBranches />} />
                <Route path="/branches" element={<Branches />} />
                <Route path="/officers" element={<Officers />} />
                <Route path="/customers" element={<Customers />} />
                <Route path="/savings" element={<Savings />} />
                <Route path="/transactions" element={<Transactions />} />
                <Route path="/pipelines" element={<Pipelines />} />
                <Route path="/settings" element={<Settings />} />
            </Routes>
        </Layout>
    );
}

export default App;
