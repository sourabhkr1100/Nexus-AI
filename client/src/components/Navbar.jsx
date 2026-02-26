import { Bell, User, Wifi } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user } = useAuth();
    const time = new Date().toLocaleTimeString();

    return (
        <header className="h-20 bg-black/20 backdrop-blur-md border-bottom border-white/10 px-8 flex items-center justify-between">
            <h1 className="text-sm md:text-lg font-head font-normal uppercase tracking-[0.2em]">
                National Security & Route intelligence System
            </h1>

            <div className="flex items-center gap-6">
                <div className="hidden md:flex items-center gap-2 text-primary">
                    <Wifi size={16} className="animate-pulse" />
                    <span className="text-xs font-head tracking-tighter">GRID.SECURE</span>
                </div>

                <div className="text-xl font-head text-white/80 tabular-nums">
                    {time}
                </div>

                <div className="flex items-center gap-4">
                    <div className="p-2 glass text-gray-400 cursor-pointer hover:text-primary transition-colors">
                        <Bell size={20} />
                    </div>
                    <div className="flex items-center gap-3 pl-4 border-l border-white/10">
                        <div className="text-right">
                            <p className="text-xs text-primary font-head">{user?.username}</p>
                            <p className="text-[10px] text-gray-500 uppercase">Sector Commander</p>
                        </div>
                        <div className="w-10 h-10 rounded-full border-2 border-white/20 bg-gradient-to-tr from-primary to-secondary p-0.5">
                            <div className="w-full h-full rounded-full bg-dark flex items-center justify-center">
                                <User size={20} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
