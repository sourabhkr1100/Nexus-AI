import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Clock, TrendingUp, ShieldAlert, Cpu } from 'lucide-react';

const RiskSimulator = () => {
    const [cities, setCities] = useState([]);
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ cityName: '', hours: 1 });

    useEffect(() => {
        const fetchCities = async () => {
            const res = await axios.get('/api/cities');
            setCities(res.data);
            if (res.data.length > 0) setForm(prev => ({ ...prev, cityName: res.data[0].name }));
        };
        fetchCities();
    }, []);

    const runSimulation = async () => {
        setLoading(true);
        setPrediction(null);
        try {
            const res = await axios.post('/api/cities/predict-risk', form);
            // Simulate neural calculating delay
            setTimeout(() => {
                setPrediction(res.data);
                setLoading(false);
            }, 2500);
        } catch (e) {
            console.error(e);
            setLoading(false);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass p-8 space-y-8"
            >
                <div>
                    <h2 className="text-2xl font-head text-primary mb-2 flex items-center gap-3">
                        <Cpu className="animate-spin-slow" /> FUTURE PREDICTOR
                    </h2>
                    <p className="text-gray-400 text-sm">Predict regional risk levels using neural temporal analysis.</p>
                </div>

                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs uppercase font-head text-gray-400">Target Sector</label>
                        <select
                            value={form.cityName}
                            onChange={(e) => setForm({ ...form, cityName: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 p-4 rounded-lg text-white font-head outline-none focus:border-primary"
                        >
                            {cities.map(c => <option key={c._id} value={c.name} className="bg-dark">{c.name}</option>)}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs uppercase font-head text-gray-400">Temporal Window (Hours)</label>
                        <div className="grid grid-cols-4 gap-3">
                            {[1, 5, 12, 24].map(h => (
                                <button
                                    key={h}
                                    onClick={() => setForm({ ...form, hours: h })}
                                    className={`py-3 rounded-lg font-head text-sm border transition-all ${form.hours === h ? 'border-primary bg-primary/20 text-primary shadow-neon-blue' : 'border-white/10 text-gray-400 hover:bg-white/5'}`}
                                >
                                    +{h}H
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={runSimulation}
                        disabled={loading}
                        className="w-full py-5 bg-secondary text-white font-head font-bold rounded-xl shadow-lg hover:shadow-secondary/40 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                    >
                        {loading ? 'CALCULATING PROBABILITIES...' : (
                            <>
                                <Zap size={20} />
                                START TEMPORAL SCAN
                            </>
                        )}
                    </button>
                </div>

                {loading && (
                    <div className="space-y-4 pt-10">
                        <div className="flex justify-between text-[10px] font-head text-primary animate-pulse">
                            <span>NEURAL PROCESSING...</span>
                            <span>98.2% LOAD</span>
                        </div>
                        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ x: '-100%' }}
                                animate={{ x: '100%' }}
                                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                                className="w-1/2 h-full bg-primary"
                            />
                        </div>
                    </div>
                )}
            </motion.div>

            <div className="space-y-8">
                <AnimatePresence>
                    {prediction ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass p-8 border-primary/20"
                        >
                            <h3 className="text-lg font-head mb-6 border-b border-white/10 pb-4">Simulation Result</h3>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <p className="text-[10px] uppercase text-gray-400 font-head">Risk Assessment</p>
                                    <h4 className={`text-2xl font-head ${prediction.prediction === 'HIGH RISK' ? 'text-secondary' : 'text-success'}`}>
                                        {prediction.prediction}
                                    </h4>
                                </div>
                                <div className="space-y-1 text-right">
                                    <p className="text-[10px] uppercase text-gray-400 font-head">Confidence Level</p>
                                    <h4 className="text-2xl font-head text-primary">{prediction.confidence}%</h4>
                                </div>
                            </div>

                            <div className="mt-8 p-6 bg-white/5 rounded-xl border border-white/10">
                                <div className="flex items-center gap-4 text-warning mb-4">
                                    <Clock />
                                    <span className="text-sm font-bold uppercase font-head">Delta Projection (+{form.hours}h)</span>
                                </div>
                                <p className="text-sm text-gray-400 leading-relaxed">
                                    Neural analysis suggests a <span className="text-white font-bold">{prediction.prediction}</span> environment within the next 24 hours. Sector parameters show increasing traffic convergence and atmospheric instability. Recommending priority monitoring for emergency routes.
                                </p>
                            </div>

                            <div className="mt-8">
                                <p className="text-[10px] uppercase text-gray-400 font-head mb-2">Confidence Scale</p>
                                <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden flex">
                                    <div className="h-full bg-primary" style={{ width: `${prediction.confidence}%` }}></div>
                                </div>
                            </div>
                        </motion.div>
                    ) : !loading && (
                        <div className="glass p-12 h-64 flex flex-col items-center justify-center text-center opacity-40">
                            <TrendingUp size={48} className="mb-4" />
                            <p className="font-head text-xs uppercase tracking-widest">Awaiting Simulation Parameters</p>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default RiskSimulator;
