import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import CityUpload from './pages/CityUpload';
import RouteMap from './pages/RouteMap';
import RiskSimulator from './pages/RiskSimulator';
import Surveillance from './pages/Surveillance';
import SystemScan from './pages/SystemScan';

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return (
        <div className="h-screen w-screen flex items-center justify-center bg-[#0b0f1a] text-[#00f2ff]">
            <div className="text-center">
                <div className="text-2xl font-bold mb-4">INITIALIZING NEURAL NETWORK...</div>
                <div className="animate-pulse">Loading...</div>
            </div>
        </div>
    );
    if (!user) return <Navigate to="/login" />;
    return children;
};

function AppContent() {
    const { user } = useAuth();

    return (
        <div className="flex bg-dark min-h-screen">
            {user && <Sidebar />}
            <div className="flex-1 flex flex-col overflow-hidden">
                {user && <Navbar />}
                <main className="flex-1 overflow-y-auto p-6">
                    <Routes>
                        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
                        <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />

                        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                        <Route path="/upload" element={<ProtectedRoute><CityUpload /></ProtectedRoute>} />
                        <Route path="/map" element={<ProtectedRoute><RouteMap /></ProtectedRoute>} />
                        <Route path="/simulator" element={<ProtectedRoute><RiskSimulator /></ProtectedRoute>} />
                        <Route path="/surveillance" element={<ProtectedRoute><Surveillance /></ProtectedRoute>} />
                        <Route path="/scan" element={<ProtectedRoute><SystemScan /></ProtectedRoute>} />
                    </Routes>
                </main>
            </div>
        </div>
    );
}

function App() {
    console.log('NEXUS AI App Initializing...');
    return (
        <Router>
            <AuthProvider>
                <AppContent />
            </AuthProvider>
        </Router>
    );
}

export default App;
