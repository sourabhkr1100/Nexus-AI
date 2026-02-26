import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { ShieldCheck, User, Mail, Lock, ArrowRight } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({ username: '', email: '', password: '' });
    const [error, setError] = useState('');
    const { register, login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(formData.username, formData.email, formData.password);
            await login(formData.email, formData.password);
            navigate('/');
        } catch (err) {
            setError('REGISTRATION FAILED: SECTOR DESIGNATOR ALREADY TAKEN');
        }
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-dark p-6">
            <div className="absolute inset-0 opacity-20 pointer-events-none">
                <div className="h-full w-full bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass w-full max-w-md p-10 relative z-10"
            >
                <div className="flex flex-col items-center mb-10">
                    <div className="w-16 h-16 rounded-2xl border-2 border-primary flex items-center justify-center shadow-neon-blue mb-4">
                        <ShieldCheck size={32} className="text-primary" />
                    </div>
                    <h1 className="text-3xl font-head tracking-widest text-white">NEXUS <span className="text-primary">AI</span></h1>
                    <p className="text-[10px] font-head text-primary/60 uppercase mt-2 tracking-[0.5em]">Sector Enrollment</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-head uppercase text-gray-500 pl-1">Commander Name</label>
                        <div className="relative">
                            <User className="absolute left-4 top-4 text-gray-500" size={18} />
                            <input
                                type="text"
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                placeholder="J. STARK"
                                className="w-full bg-white/5 border border-white/10 p-4 pl-12 rounded-lg focus:border-primary outline-none text-white font-body"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-head uppercase text-gray-500 pl-1">Uplink Email</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-4 text-gray-500" size={18} />
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                placeholder="commander@nexus.gov"
                                className="w-full bg-white/5 border border-white/10 p-4 pl-12 rounded-lg focus:border-primary outline-none text-white font-body"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-head uppercase text-gray-500 pl-1">Security Key</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-4 text-gray-500" size={18} />
                            <input
                                type="password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                placeholder="••••••••"
                                className="w-full bg-white/5 border border-white/10 p-4 pl-12 rounded-lg focus:border-primary outline-none text-white font-body"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="text-secondary text-[10px] font-head text-center animate-pulse tracking-widest bg-secondary/10 p-2 rounded mt-4">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="group w-full py-4 bg-primary text-dark font-head font-bold text-lg rounded-lg shadow-neon-blue hover:scale-[1.02] transition-all flex items-center justify-center gap-3 mt-6"
                    >
                        REQUEST ACCESS <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </form>

                <p className="mt-8 text-center text-gray-500 text-xs font-head uppercase">
                    Already Authorized? <Link to="/login" className="text-primary hover:underline">Verify Identity</Link>
                </p>
            </motion.div>
        </div>
    );
};

export default Register;
