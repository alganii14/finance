import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '../bootstrap'; // Import bootstrap.js to setup axios interceptors
import App from './App';
import './styles/dashboard.css';
import '../../css/tables.css';

ReactDOM.createRoot(document.getElementById('react-root')).render(
    <React.StrictMode>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </React.StrictMode>
);
