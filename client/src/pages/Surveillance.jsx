import { motion } from 'framer-motion';
import { Camera, Radio, Maximize2 } from 'lucide-react';

const CameraFeed = ({ id, location, isDanger }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: id * 0.1 }}
        className={`glass overflow-hidden group aspect-video relative border-2 transition-all duration-500 ${isDanger ? 'neon-border-red border-secondary' : 'hover:border-primary/50 border-white/10'}`}
    >
        <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isDanger ? 'bg-secondary animate-pulse' : 'bg-success shadow-neon-green'}`}></div>
            <span className="text-[10px] font-head text-white drop-shadow-md">CAM-{100 + id} // {location}</span>
        </div>

        <video
            autoPlay
            muted
            loop
            className={`w-full h-full object-cover transition-all duration-700 ${isDanger ? 'grayscale' : 'grayscale group-hover:grayscale-0 contrast-125'}`}
        >
            <source src="https://assets.mixkit.co/videos/preview/mixkit-city-traffic-at-night-vertical-shot-16345-large.mp4" type="video/mp4" />
        </video>

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none"></div>

        <div className="absolute bottom-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
            <button className="p-2 glass text-white hover:text-primary transition-all">
                <Maximize2 size={16} />
            </button>
        </div>

        <div className="absolute bottom-3 left-3 flex items-center gap-4 text-[9px] font-head text-primary/80">
            <div className="flex items-center gap-1"><Radio size={10} /> LINKED</div>
            <div className="flex items-center gap-1"><Camera size={10} /> THERMAL ACTIVE</div>
        </div>

        {isDanger && (
            <div className="absolute inset-0 bg-secondary/5 pointer-events-none flex flex-col items-center justify-center">
                <div className="px-4 py-1 bg-secondary text-white font-head text-[10px] uppercase shadow-lg mb-2">High Threat Detected</div>
            </div>
        )}
    </motion.div>
);

const Surveillance = () => {
    const feeds = [
        { id: 1, location: 'DELHI SECTOR 4', isDanger: true },
        { id: 2, location: 'MUMBAI GATEWAY', isDanger: false },
        { id: 3, location: 'BOKARO INDUSTRY', isDanger: false },
        { id: 4, location: 'RAMGARH NH33', isDanger: true },
        { id: 5, location: 'CHANDANPURA GRID', isDanger: false },
        { id: 6, location: 'NATIONAL SECTOR 1', isDanger: false },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-head text-primary uppercase">Multi-Grid Neural Surveillance</h2>
                    <p className="text-gray-400 text-sm">Real-time visual feeds with automated threat detection.</p>
                </div>
                <div className="flex gap-4">
                    <div className="glass px-4 py-2 border-primary/30 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-success"></span>
                        <span className="text-xs font-head text-white uppercase">4 FEEDS OPTIMAL</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {feeds.map(feed => <CameraFeed key={feed.id} {...feed} />)}
            </div>
        </div>
    );
};

export default Surveillance;
