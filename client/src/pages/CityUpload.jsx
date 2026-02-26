import { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Upload, CheckCircle2, AlertCircle } from 'lucide-react';

const CityUpload = () => {
    const [formData, setFormData] = useState({
        name: '',
        crimeRate: 5,
        trafficLevel: 5,
        petrolPumps: 5,
        hospitals: 5,
        roadCondition: 5,
        emergencyAccess: 5
    });
    const [status, setStatus] = useState({ type: '', msg: '' });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'name' ? value : parseInt(value)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: 'loading', msg: 'Synchronizing with Neural Grid...' });
        try {
            await axios.post('/api/cities/upload', formData);
            setStatus({ type: 'success', msg: 'City intelligence uploaded successfully.' });
            setTimeout(() => setStatus({ type: '', msg: '' }), 3000);
        } catch (err) {
            setStatus({ type: 'error', msg: 'Uplink failed: ' + (err.response?.data?.error || err.message) });
        }
    };

    const fields = [
        { name: 'crimeRate', label: 'Crime Index' },
        { name: 'trafficLevel', label: 'Traffic Density' },
        { name: 'petrolPumps', label: 'Refueling Grid' },
        { name: 'hospitals', label: 'Medical Proximity' },
        { name: 'roadCondition', label: 'Infrastructure Integrity' },
        { name: 'emergencyAccess', label: 'Rapid Response Access' },
    ];

    return (
        <div className="max-w-4xl mx-auto">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass p-10"
            >
                <div className="flex items-center gap-4 mb-10 border-b border-white/10 pb-6">
                    <div className="p-3 bg-primary/20 text-primary rounded-xl">
                        <Upload size={32} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-head">Intelligence Ingest</h2>
                        <p className="text-gray-400">Update national safety database with regional field reports.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="space-y-2">
                        <label className="text-xs uppercase font-head text-primary">Target Sector (City Name)</label>
                        <input
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="INPUT DESIGNATOR..."
                            className="w-full bg-white/5 border border-white/10 p-4 rounded-lg focus:border-primary outline-none text-xl font-head text-white placeholder:text-white/10"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                        {fields.map(field => (
                            <div key={field.name} className="space-y-3">
                                <div className="flex justify-between items-center text-xs uppercase font-head">
                                    <label className="text-gray-400">{field.label}</label>
                                    <span className="text-primary font-bold">{formData[field.name]} / 10</span>
                                </div>
                                <input
                                    type="range"
                                    name={field.name}
                                    min="1"
                                    max="10"
                                    value={formData[field.name]}
                                    onChange={handleChange}
                                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary"
                                />
                            </div>
                        ))}
                    </div>

                    <button
                        type="submit"
                        disabled={status.type === 'loading'}
                        className="w-full py-5 bg-primary text-dark font-head font-bold text-lg rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                        {status.type === 'loading' ? (
                            <div className="w-6 h-6 border-4 border-dark border-t-white rounded-full animate-spin"></div>
                        ) : (
                            <>
                                <Upload size={24} />
                                INITIALIZE UPLOAD
                            </>
                        )}
                    </button>

                    {status.msg && (
                        <div className={`p-4 rounded-lg flex items-center gap-3 font-head text-sm animate-pulse
                            ${status.type === 'success' ? 'bg-success/20 text-success' : 'bg-secondary/20 text-secondary'}`}>
                            {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                            {status.msg}
                        </div>
                    )}
                </form>
            </motion.div>
        </div>
    );
};

export default CityUpload;
