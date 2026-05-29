import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Cars from './pages/Cars.jsx';
import Services from './pages/Services.jsx';
import ServiceRecords from './pages/ServiceRecords.jsx';
import Payments from './pages/Payments.jsx';
import Reports from './pages/Reports.jsx';

const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return (
        <div className="h-screen w-screen flex items-center justify-center bg-[#E4E3E0]">
            <div className="font-mono text-xs animate-pulse uppercase">Initializing System...</div>
        </div>
    );
    return user ? <Layout>{children}</Layout> : <Navigate to="/login" />;
};

export default function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                    <Route path="/cars" element={<PrivateRoute><Cars /></PrivateRoute>} />
                    <Route path="/services" element={<PrivateRoute><Services /></PrivateRoute>} />
                    <Route path="/records" element={<PrivateRoute><ServiceRecords /></PrivateRoute>} />
                    <Route path="/payments" element={<PrivateRoute><Payments /></PrivateRoute>} />
                    <Route path="/reports" element={<PrivateRoute><Reports /></PrivateRoute>} />
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}
