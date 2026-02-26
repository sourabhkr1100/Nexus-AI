import { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Zap, Search, Globe, AlertTriangle } from 'lucide-react';

const SystemScan = () => {
    const [isScanning, setIsScanning] = useState(false);
    const [result, setResult] = useState(null);

    const startScan = async () => {
        setIsScanning(true);
        setResult(null);
        try {
            const res = await axios.post('/api/cities/system-scan');
            // Dramatic pause
            setTimeout(() => {
                setResult(res.data);
                setIsScanning(false);
            }, 3000);
        } catch (e) {
            console.error(e);
            setIsScanning(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] relative">
            <AnimatePresence>
                {!result && !isScanning && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="text-center space-y-12"
                    >
                        <div className="relative inline-block">
                            <div className="w-64 h-64 rounded-full border-4 border-dashed border-primary/20 flex items-center justify-center">
                                <ShieldAlert size={120} className="text-primary/20" />
                            </div>
                            <div className="absolute inset-0 border-2 border-primary rounded-full animate-ping opacity-20"></div>
                        </div>

                        <div className="space-y-4">
                            <h2 className="text-4xl font-head tracking-[0.3em] text-white">READY FOR SCAN</h2>
                            <p className="text-gray-500 max-w-md mx-auto uppercase text-xs leading-relaxed font-head">Initialize global neural sweep across all registered national safety sectors.</p>
                        </div>

                        <button
                            onClick={startScan}
                            className="group relative px-12 py-6 bg-transparent border-2 border-primary overflow-hidden transition-all duration-500 hover:shadow-neon-blue"
                        >
                            <div className="absolute inset-0 bg-primary translate-y-[101%] group-hover:translate-y-0 transition-transform duration-500"></div>
                            <span className="relative z-10 font-head font-bold text-xl text-primary group-hover:text-dark transition-colors flex items-center gap-4">
                                <Zap /> INITIATE NATIONAL SCAN
                            </span>
                        </button>
                    </motion.div>
                )}

                {isScanning && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-dark/90 backdrop-blur-xl flex flex-col items-center justify-center"
                    >
                        <div className="w-full h-1 bg-white/5 absolute top-0">
                            <motion.div
                                initial={{ left: '-100%' }}
                                animate={{ left: '100%' }}
                                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                className="absolute top-0 bottom-0 w-1/2 bg-primary shadow-neon-blue"
                            />
                        </div>

                        <div className="space-y-12 text-center">
                            <div className="relative">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                                    className="w-80 h-80 rounded-full border-2 border-dashed border-primary/40 flex items-center justify-center"
                                >
                                    <Globe size={60} className="text-primary animate-pulse" />
                                </motion.div>
                                <div className="absolute inset-x-0 -bottom-10 flex justify-center">
                                    <div className="px-6 py-2 glass border-primary text-primary font-head text-sm">SCANNING CORE GRID...</div>
                                </div>
                            </div>

                            <div className="space-y-2 mt-20 max-w-xs mx-auto">
                                <div className="flex justify-between text-[10px] font-head text-primary/60 mb-1">
                                    <span>ENCRYPTING DATA</span>
                                    <span>{Math.floor(Math.random() * 100)}%</span>
                                </div>
                                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: '100%' }}
                                        transition={{ duration: 3 }}
                                        className="h-full bg-primary"
                                    />
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {result && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass p-12 max-w-2xl w-full border-secondary/30 relative overflow-hidden"
                    >
                        <div className="absolute top-0 left-0 w-full h-1 bg-secondary animate-pulse"></div>

                        <div className="flex items-center gap-6 mb-10 border-b border-white/10 pb-8">
                            <div className="p-5 bg-secondary/20 text-secondary rounded-2xl shadow-neon-red">
                                <AlertTriangle size={48} />
                            </div>
                            <div>
                                <h3 className="text-3xl font-head text-white">SCAN COMPLETE</h3>
                                <p className="text-secondary font-head text-xs tracking-widest mt-1 uppercase">Attention: Anomalies Detected</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-12 mb-10">
                            <div className="space-y-2">
                                <p className="text-[10px] uppercase font-head text-gray-500">Sectors Analyzed</p>
                                <p className="text-4xl font-head font-bold text-white">{result.totalCities}</p>
                            </div>
                            <div className="space-y-2">
                                <p className="text-[10px] uppercase font-head text-gray-500">Threat Zones</p>
                                <p className="text-4xl font-head font-bold text-secondary">{result.unsafeZones}</p>
                            </div>
                        </div>

                        <div className="p-6 bg-secondary/5 border border-secondary/20 rounded-xl space-y-4">
                            <div className="flex items-center gap-2 text-secondary font-head text-xs uppercase">
                                <AlertTriangle size={14} /> Intelligence Suggestion
                            </div>
                            <p className="text-xs text-gray-400 leading-normal font-body">
                                AI has identified <span className="text-secondary font-bold font-head">{result.unsafeZones}</span> high-risk zones requiring immediate administrative attention. Local police hubs and emergency responders in these sectors have been put on yellow alert status. Neural grid synchronization complete.
                            </p>
                        </div>

                        <button
                            onClick={() => setResult(null)}
                            className="mt-10 w-full py-4 glass border-white/20 hover:bg-white/5 text-gray-400 font-head text-sm uppercase transition-all"
                        >
                            Dismiss Report
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SystemScan;
