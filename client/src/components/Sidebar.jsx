import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Map as MapIcon,
    Upload,
    ShieldAlert,
    Video,
    Zap,
    LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
    const { logout } = useAuth();

    const menuItems = [
        { path: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
        { path: '/map', icon: <MapIcon size={20} />, label: 'Safe Route Map' },
        { path: '/upload', icon: <Upload size={20} />, label: 'City Data Upload' },
        { path: '/simulator', icon: <Zap size={20} />, label: 'Risk Simulator' },
        { path: '/surveillance', icon: <Video size={20} />, label: 'Surveillance' },
        { path: '/scan', icon: <ShieldAlert size={20} />, label: 'System Scan' },
    ];

    return (
        <aside className="w-64 bg-black/40 backdrop-blur-xl border-r border-white/10 flex flex-col h-screen">
            <div className="p-6 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full border-2 border-primary flex items-center justify-center shadow-neon-blue animate-pulse">
                    <span className="text-primary font-bold">N</span>
                </div>
                <h2 className="text-xl font-head bg-gradient-to-r from-white to-primary bg-clip-text text-transparent">
                    NEXUS <span className="text-xs">AI</span>
                </h2>
            </div>

            <nav className="flex-1 mt-6 px-4 space-y-2 text-gray-400">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `
                            flex items-center gap-4 p-3 rounded-lg transition-all duration-300
                            ${isActive ? 'bg-primary/20 text-primary border-l-4 border-primary shadow-neon-blue' : 'hover:bg-white/5 hover:text-white'}
                        `}
                    >
                        {item.icon}
                        <span className="font-medium">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-white/10">
                <button
                    onClick={logout}
                    className="flex items-center gap-4 w-full p-3 text-secondary hover:bg-secondary/10 rounded-lg transition-all"
                >
                    <LogOut size={20} />
                    <span className="font-bold uppercase tracking-widest text-sm">Terminate Session</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
