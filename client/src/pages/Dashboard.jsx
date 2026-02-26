import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Activity, ShieldOff, MapPin, Radio } from 'lucide-react';

const StatCard = ({ icon, label, value, colorClass, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className="glass p-6 relative overflow-hidden"
    >
        <div className={`absolute top-0 left-0 w-1 h-full ${colorClass}`}></div>
        <div className="flex items-center gap-4">
            <div className={`p-4 rounded-lg bg-white/5 ${colorClass.replace('bg-', 'text-')}`}>
                {icon}
            </div>
            <div>
                <p className="text-gray-400 text-sm uppercase font-head">{label}</p>
                <h3 className="text-3xl font-bold font-head">{value}</h3>
            </div>
        </div>
    </motion.div>
);

const Dashboard = () => {
    const [stats, setStats] = useState({ cities: 0, unsafe: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get('/api/cities');
                const cities = res.data;
                const unsafe = cities.filter(c => {
                    // Replicated logic for frontend display
                    const risk = (c.crimeRate * 0.3) + (c.trafficLevel * 0.2) + ((10 - c.petrolPumps) * 0.1) + ((10 - c.hospitals) * 0.1) + ((10 - c.roadCondition) * 0.2) + ((10 - c.emergencyAccess) * 0.1);
                    return risk > 6;
                }).length;
                setStats({ cities: cities.length, unsafe });
            } catch (e) {
                console.error(e);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    icon={<MapPin />}
                    label="Cities Connected"
                    value={stats.cities}
                    colorClass="bg-primary"
                    delay={0.1}
                />
                <StatCard
                    icon={<ShieldOff />}
                    label="High Risk Zones"
                    value={stats.unsafe}
                    colorClass="bg-secondary"
                    delay={0.2}
                />
                <StatCard
                    icon={<Activity />}
                    label="Threat Level"
                    value={stats.unsafe > 0 ? "HIGH" : "LOW"}
                    colorClass={stats.unsafe > 0 ? "bg-secondary" : "bg-success"}
                    delay={0.3}
                />
                <StatCard
                    icon={<Radio />}
                    label="System Status"
                    value="ACTIVE"
                    colorClass="bg-success"
                    delay={0.4}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="glass p-8"
                >
                    <h3 className="text-xl font-head mb-6 border-b border-white/10 pb-4">Neural Activity Feed</h3>
                    <div className="space-y-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="flex gap-4 text-sm border-l-2 border-primary/30 pl-4 py-2 hover:bg-white/5 transition-colors">
                                <span className="text-primary font-head">[{new Date().toLocaleTimeString()}]</span>
                                <span className="text-gray-400">Sector {i * 12} scanning complete. No anomalies detected.</span>
                            </div>
                        ))}
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                    className="glass p-8 flex flex-col items-center justify-center text-center"
                >
                    <div className="w-48 h-48 rounded-full border-4 border-dashed border-primary/20 flex items-center justify-center relative">
                        <div className="w-32 h-32 rounded-full border-2 border-primary shadow-neon-blue animate-pulse-fast"></div>
                        <div className="absolute inset-0 border-t-4 border-primary rounded-full animate-spin"></div>
                    </div>
                    <h4 className="mt-8 font-head text-primary uppercase animate-pulse">Global Security Uplink Active</h4>
                    <p className="text-gray-500 text-sm mt-2">Connecting to National Command Center...</p>
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;
