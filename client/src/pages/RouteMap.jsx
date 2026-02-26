import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShieldCheck, AlertTriangle, Navigation, MapPin, Zap, Clock,
    Ruler, Info, Fuel, Lightbulb, Activity, Radio, Shield,
    Mic, MicOff, Volume2, Plus, Calendar, Settings, X, Search,
    ChevronDown, Target, Loader2
} from 'lucide-react';

// --- Global Config & Mock Data ---
const PLACES_DB = {
    'Delhi': ['Connaught Place', 'India Gate', 'Chandni Chowk', 'Dwarka Sector 10', 'Rohini', 'Vasant Kunj'],
    'Mumbai': ['Marine Drive', 'Andheri West', 'Bandra', 'Dharavi', 'Colaba', 'Borivali'],
    'Bangalore': ['Indiranagar', 'Koramangala', 'Whitefield', 'Electronic City', 'MG Road', 'HSR Layout'],
    'Ranchi': ['Main Road', 'Lalpur', 'Bariatu', 'Hinoo', 'Dhurwa', 'Kanke'],
    'Patna': ['Boring Road', 'Kankarbagh', 'Bailey Road', 'Patliputra', 'Fraser Road'],
    'Bokaro': ['Sector 4', 'Sector 9', 'City Centre', 'Chas', 'Sector 12'],
    'Ramgarh': ['Main Market', 'Ramgarh Cantt', 'Bijulia', 'Gola Road'],
    'Kolkata': ['Park Street', 'Salt Lake', 'New Town', 'Howrah', 'Gariahat'],
    'Chennai': ['Adyar', 'T Nagar', 'Velachery', 'Anna Nagar', 'Mylapore'],
    'Hyderabad': ['Banjara Hills', 'Gachibowli', 'Hitech City', 'Jubilee Hills', 'Secunderabad'],
    'Ahmedabad': ['Satellite', 'SG Highway', 'Navrangpura', 'Prahlad Nagar', 'Bopal'],
    'Pune': ['Kothrud', 'Hinjewadi', 'Viman Nagar', 'Baner', 'Magarpatta'],
    'Jaipur': ['Malviya Nagar', 'Vaishali Nagar', 'C Scheme', 'Mansarovar', 'Raja Park'],
    'Lucknow': ['Gomti Nagar', 'Hazratganj', 'Aliganj', 'Indira Nagar', 'Charbagh'],
    'Chandanpura': ['Main Square', 'Rural Bypass', 'North Sector', 'Industrial Belt']
};

const RISK_TYPES = [
    "No Street Lights", "No Petrol Pump", "High Crime Zone",
    "Accident Prone Area", "Flood Risk", "Low Network",
    "Isolated Road", "Women Safety Risk", "No Hospital Nearby", "No Police Nearby"
];

// Leaflet Marker Fix
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconUrl: markerIcon.split('?')[0],
    iconRetinaUrl: markerIcon2x.split('?')[0],
    shadowUrl: markerShadow.split('?')[0],
});

// --- Reactive Map Components ---
const MapController = ({ bounds, center }) => {
    const map = useMap();
    useEffect(() => {
        if (bounds && bounds.length > 0) {
            const lBounds = L.latLngBounds(bounds);
            map.fitBounds(lBounds, { padding: [60, 60], duration: 1.5 });
        } else if (center) {
            map.setView(center, map.getZoom(), { animate: true });
        }
    }, [bounds, center, map]);
    return null;
};

const RouteMap = () => {
    // --- 🧩 CENTRAL REACTIVE STORE (AppState) ---
    const [appState, setAppState] = useState({
        cities: [],
        riskZones: [],

        // Selections
        selectedSourceCity: '',
        selectedDestCity: '',
        availableSourcePlaces: [],
        availableDestPlaces: [],
        selectedSourcePlace: '',
        selectedDestPlace: '',

        // Navigation results
        routes: [],
        selectedRouteIdx: 0,

        // System state
        isLoading: false,
        isMapReady: false,
        isListening: false,
        isSpeaking: false,
        transcript: '',
        showRiskModal: false,

        // Simulation / Time
        currentTime: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })
    });

    const recognitionRef = useRef(null);

    // --- 🎙 JARVIS VOICE ENGINE ---
    const stateRef = useRef(appState);
    useEffect(() => { stateRef.current = appState; }, [appState]);

    const speak = useCallback((text) => {
        if (!window.speechSynthesis) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.onstart = () => setAppState(prev => ({ ...prev, isSpeaking: true }));
        utterance.onend = () => setAppState(prev => ({ ...prev, isSpeaking: false }));
        utterance.rate = 1.05;
        utterance.pitch = 0.95;
        window.speechSynthesis.speak(utterance);
    }, []);

    const processVoiceCommand = (cmd) => {
        const command = cmd.toLowerCase();
        const { routes, selectedRouteIdx } = stateRef.current;
        console.log("JARVIS Intent Detection:", command, "Current Routes:", routes.length);

        if (command.includes("safest route") || command.includes("find route") || command.includes("navigate") || command.includes("start")) {
            speak("Neural grid synchronized. Calculating most secure navigation corridor between selected sectors.");
            handleInitiateNavigation();
        }
        else if (command.includes("balanced") || command.includes("alternative") || command.includes("path 2")) {
            setAppState(prev => ({ ...prev, selectedRouteIdx: 1 }));
            speak("Switching to optimized balanced corridor. ETA synchronized.");
        }
        else if (command.includes("path 3") || command.includes("isolated")) {
            setAppState(prev => ({ ...prev, selectedRouteIdx: 2 }));
            speak("Secondary path selected. Caution: This route has minimal telemetry coverage.");
        }
        else if (command.includes("safest path") || command.includes("path 1")) {
            setAppState(prev => ({ ...prev, selectedRouteIdx: 0 }));
            speak("Primary safety corridor restored.");
        }
        else if (command.includes("why") || command.includes("explain") || command.includes("threat") || command.includes("risk")) {
            const activeRoute = routes[selectedRouteIdx];
            if (activeRoute) {
                const reasons = activeRoute.factors.map(f => f.text).join(". ");
                speak(reasons ? `Threat Analysis: ${reasons}` : "Strategic analysis confirms this path is currently clear of active threats.");
            } else {
                speak("Please initiate a navigation path first for analysis.");
            }
        }
        else if (command.includes("mark") || command.includes("add risk") || command.includes("report")) {
            setAppState(prev => ({ ...prev, showRiskModal: true }));
            speak("Opening Intelligence Upload interface. Please specify threat parameters.");
        }
        else if (command.includes("hey nexus") || command.includes("jarvis") || command.includes("online") || command.includes("hello")) {
            speak("Nexus AI Prime is online. Global surveillance systems active. How can I assist, sir?");
        }
    };

    const toggleListening = () => {
        if (appState.isListening) {
            recognitionRef.current?.stop();
            return;
        }

        if (!('webkitSpeechRecognition' in window)) {
            alert("Voice recognition not supported.");
            return;
        }

        const recognition = new window.webkitSpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
            const current = event.results[event.results.length - 1];
            const text = current[0].transcript;
            setAppState(prev => ({ ...prev, transcript: text }));
            if (current.isFinal) processVoiceCommand(text);
        };

        recognition.onstart = () => setAppState(prev => ({ ...prev, isListening: true }));
        recognition.onend = () => setAppState(prev => ({ ...prev, isListening: false }));

        recognitionRef.current = recognition;
        recognition.start();
    };

    // --- 🏙 CITY -> PLACE DYNAMIC LOADING ---
    const handleCityChange = (type, cityName) => {
        const normalizedCity = cityName ? cityName.trim() : "";
        const places = PLACES_DB[normalizedCity] || [];

        console.log(`Syncing Sector: ${normalizedCity}, Intelligence Found: ${places.length}`);

        setAppState(prev => ({
            ...prev,
            [type === 'source' ? 'selectedSourceCity' : 'selectedDestCity']: normalizedCity,
            [type === 'source' ? 'availableSourcePlaces' : 'availableDestPlaces']: places,
            [type === 'source' ? 'selectedSourcePlace' : 'selectedDestPlace']: places[0] || '',
        }));

        if (places.length > 0) {
            speak(`${normalizedCity} sector selected. ${places.length} dynamic points of interest loaded.`);
        }
    };

    // --- 🧠 AI SAFETY SCORING ENGINE ---
    const calculateSafetyScore = (route, sCity, dCity, idx, allRisks) => {
        let score = 90; // Premium base score
        const factors = [];

        // 1. Static City Risk (Crime/Road)
        const avgCrime = (sCity.crimeRate + dCity.crimeRate) / 2;
        const avgRoad = (sCity.roadCondition + dCity.roadCondition) / 2;

        if (avgCrime > 6) {
            score -= 15;
            factors.push({ icon: Shield, text: `High Crime Density in Sector ${sCity.name}`, color: "text-secondary" });
        }
        if (avgRoad < 6) {
            score -= 10;
            factors.push({ icon: Ruler, text: "Structural Road Integrity Warning", color: "text-warning" });
        }

        // 2. Dynamic Risk Intersection (TIME-AWARE)
        const now = new Date();
        const currentTimeMinutes = now.getHours() * 60 + now.getMinutes();

        const activeRisks = allRisks.filter(zone => {
            const [startH, startM] = zone.startTime.split(':').map(Number);
            const [endH, endM] = zone.endTime.split(':').map(Number);
            const startMinutes = startH * 60 + startM;
            const endMinutes = endH * 60 + endM;

            // Handle overnight shifts (e.g., 22:00 to 04:00)
            if (startMinutes <= endMinutes) {
                return currentTimeMinutes >= startMinutes && currentTimeMinutes <= endMinutes;
            } else {
                return currentTimeMinutes >= startMinutes || currentTimeMinutes <= endMinutes;
            }
        });

        activeRisks.forEach(zone => {
            // Simple proximity simulation for demo
            if (zone.city === sCity.name || zone.city === dCity.name) {
                const penalty = zone.severity === 'CRITICAL' ? 30 : (zone.severity === 'HIGH' ? 20 : 10);
                score -= penalty;
                factors.push({ icon: AlertTriangle, text: `ACTIVE THREAT: ${zone.riskTypes[0]} at ${zone.place}`, color: "text-secondary" });
            }
        });

        // 3. Route Diversity (Alternatives)
        if (idx === 1) score -= 5;
        if (idx === 2) {
            score -= 30;
            factors.push({ icon: Zap, text: "Unverified Highway / No Telemetry", color: "text-secondary" });
        }

        const final = Math.max(5, Math.min(100, score));
        return {
            score: final,
            type: final > 75 ? 'SAFEST' : (final > 45 ? 'BALANCED' : 'DANGEROUS'),
            color: final > 75 ? '#00ff88' : (final > 45 ? '#3b82f6' : '#ff003c'),
            factors,
            distance: (route.distance / 1000).toFixed(1),
            duration: Math.ceil(route.duration / 60)
        };
    };

    // --- 🛣 NAVIGATION REFRESH ENGINE ---
    const handleInitiateNavigation = async () => {
        const { selectedSourceCity, selectedDestCity, cities, riskZones } = appState;
        if (!selectedSourceCity || !selectedDestCity || selectedSourceCity === selectedDestCity) return;

        setAppState(prev => ({ ...prev, isLoading: true, routes: [] }));
        try {
            const sCity = cities.find(c => c.name === selectedSourceCity);
            const dCity = cities.find(c => c.name === selectedDestCity);

            const url = `https://router.project-osrm.org/route/v1/driving/${sCity.lng},${sCity.lat};${dCity.lng},${dCity.lat}?overview=full&geometries=geojson&alternatives=true`;
            const response = await fetch(url);
            const data = await response.json();

            if (data.code !== 'Ok') throw new Error("Navigation server down");

            const processed = data.routes.map((r, idx) => {
                const geometry = r.geometry.coordinates.map(c => [c[1], c[0]]);
                const safety = calculateSafetyScore(r, sCity, dCity, idx, riskZones);
                return { id: idx, geometry, ...safety };
            });

            setAppState(prev => ({
                ...prev,
                routes: processed,
                selectedRouteIdx: 0,
                isLoading: false
            }));

            // Alert if path is risky
            if (processed[0].score < 60) {
                speak("Warning. The primary route crosses high-risk zones. Analyzing safest alternatives.");
            } else {
                speak("Strategic path calculated. 90 percent plus safety consensus established.");
            }
        } catch (e) {
            console.error("Nav Error", e);
            setAppState(prev => ({ ...prev, isLoading: false }));
        }
    };

    // --- ⚠ RISK CONTROLLER ---
    const [riskForm, setRiskForm] = useState({
        city: '', place: '', severity: 'HIGH', startTime: '18:00', endTime: '06:00',
        riskTypes: ['High Crime Zone']
    });

    const handleUploadRisk = async () => {
        const cityObj = appState.cities.find(c => c.name === riskForm.city);
        if (!cityObj) return;

        try {
            const res = await axios.post('/api/cities/risk-zones', {
                ...riskForm, lat: cityObj.lat, lng: cityObj.lng
            });

            setAppState(prev => ({
                ...prev,
                riskZones: [...prev.riskZones, res.data],
                showRiskModal: false
            }));

            speak("Intelligence log updated. Map layers synchronized.");
            // Recalculate if routes active
            if (appState.routes.length > 0) handleInitiateNavigation();
        } catch (e) { console.error(e); }
    };

    // --- Lifecycles ---
    useEffect(() => {
        const init = async () => {
            try {
                const [cRes, rRes] = await Promise.all([
                    axios.get('/api/cities'),
                    axios.get('/api/cities/risk-zones')
                ]);
                const citiesData = cRes.data;
                const riskData = rRes.data;

                setAppState(prev => ({
                    ...prev,
                    cities: citiesData,
                    riskZones: riskData,
                    selectedSourceCity: citiesData[0]?.name || '',
                    selectedDestCity: citiesData[citiesData.length - 1]?.name || '',
                    availableSourcePlaces: PLACES_DB[citiesData[0]?.name] || [],
                    availableDestPlaces: PLACES_DB[citiesData[citiesData.length - 1]?.name] || [],
                    selectedSourcePlace: PLACES_DB[citiesData[0]?.name]?.[0] || '',
                    selectedDestPlace: PLACES_DB[citiesData[citiesData.length - 1]?.name]?.[0] || '',
                }));
            } catch (e) { console.error("Initial Load Fail", e); }
        };
        init();
    }, []);

    const activeRoute = appState.routes[appState.selectedRouteIdx];
    const center = appState.cities[0] ? [appState.cities[0].lat, appState.cities[0].lng] : [28.6139, 77.2090];

    return (
        <div className="h-full flex flex-col lg:flex-row gap-6 pb-6 overflow-hidden relative">

            {/* 🎙 AI ASSISTANT ORB (Floating) */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[2000] flex flex-col items-center gap-3">
                <motion.div
                    onClick={toggleListening}
                    animate={appState.isSpeaking ? { scale: [1, 1.3, 1], boxShadow: ["0 0 20px #00f2ff", "0 0 40px #00f2ff", "0 0 20px #00f2ff"] } : (appState.isListening ? { scale: [1, 1.1, 1] } : {})}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className={`h-20 w-20 rounded-full cursor-pointer flex items-center justify-center border-2 shadow-2xl transition-all ${appState.isListening ? 'bg-primary/20 border-primary' : 'bg-dark/80 glass border-primary/40 hover:border-primary'}`}
                >
                    {appState.isListening ? <Mic className="text-primary animate-pulse" size={28} /> :
                        (appState.isSpeaking ? <Volume2 className="text-primary" size={28} /> : <Zap className="text-primary" size={28} />)}
                </motion.div>
                <AnimatePresence>
                    {appState.transcript && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="bg-dark/90 px-4 py-1.5 rounded-full border border-primary/20 text-[10px] text-primary/80 uppercase font-head tracking-[0.2em] backdrop-blur-md">
                            {appState.transcript}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* 📋 LEFT: REACTIVE CONTROL PANEL */}
            <div className="w-full lg:w-[440px] flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar z-10">

                {/* 📍 Location Hub */}
                <div className="glass p-5 border-primary/20 space-y-5">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/20 rounded-lg text-primary"><Search size={18} /></div>
                            <h2 className="text-lg font-head text-white tracking-widest uppercase">Navigation Hub</h2>
                        </div>
                        <motion.button whileHover={{ rotate: 90 }} onClick={() => setAppState(p => ({ ...p, showRiskModal: true }))} className="p-2 bg-secondary/10 text-secondary rounded-lg border border-secondary/20">
                            <Plus size={18} />
                        </motion.button>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        {/* Source Selection */}
                        <div className="space-y-3 p-4 bg-white/5 rounded-xl border border-white/5">
                            <div className="flex items-center gap-2 text-[10px] font-head text-primary/60 uppercase">
                                <MapPin size={12} /> Origin Sector
                            </div>
                            <div className="grid grid-cols-1 gap-2">
                                <select
                                    value={appState.selectedSourceCity}
                                    onChange={e => handleCityChange('source', e.target.value)}
                                    className="bg-dark/80 border border-white/10 p-2.5 rounded-lg text-white font-head text-xs outline-none focus:border-primary"
                                >
                                    <option value="">Select City</option>
                                    {appState.cities.map(c => <option key={c._id} value={c.name} className="bg-dark">{c.name}</option>)}
                                </select>
                                <select
                                    disabled={!appState.selectedSourceCity}
                                    value={appState.selectedSourcePlace}
                                    onChange={e => setAppState(p => ({ ...p, selectedSourcePlace: e.target.value }))}
                                    className="bg-dark/80 border border-white/10 p-2.5 rounded-lg text-white font-head text-[11px] outline-none focus:border-primary disabled:opacity-40"
                                >
                                    {appState.availableSourcePlaces.length > 0 ?
                                        appState.availableSourcePlaces.map(p => <option key={p} value={p} className="bg-dark">{p}</option>) :
                                        <option>Identify Sector First</option>}
                                </select>
                            </div>
                        </div>

                        {/* Destination Selection */}
                        <div className="space-y-3 p-4 bg-white/5 rounded-xl border border-white/5">
                            <div className="flex items-center gap-2 text-[10px] font-head text-secondary/60 uppercase">
                                <Target size={12} /> Target Destination
                            </div>
                            <div className="grid grid-cols-1 gap-2">
                                <select
                                    value={appState.selectedDestCity}
                                    onChange={e => handleCityChange('dest', e.target.value)}
                                    className="bg-dark/80 border border-white/10 p-2.5 rounded-lg text-white font-head text-xs outline-none focus:border-secondary"
                                >
                                    <option value="">Select City</option>
                                    {appState.cities.map(c => <option key={c._id} value={c.name} className="bg-dark">{c.name}</option>)}
                                </select>
                                <select
                                    disabled={!appState.selectedDestCity}
                                    value={appState.selectedDestPlace}
                                    onChange={e => setAppState(p => ({ ...p, selectedDestPlace: e.target.value }))}
                                    className="bg-dark/80 border border-white/10 p-2.5 rounded-lg text-white font-head text-[11px] outline-none focus:border-secondary disabled:opacity-40"
                                >
                                    {appState.availableDestPlaces.length > 0 ?
                                        appState.availableDestPlaces.map(p => <option key={p} value={p} className="bg-dark">{p}</option>) :
                                        <option>Identify Sector First</option>}
                                </select>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={handleInitiateNavigation}
                        disabled={appState.isLoading || !appState.selectedSourceCity || !appState.selectedDestCity}
                        className="w-full py-4 bg-primary text-dark font-head font-bold text-xs tracking-widest rounded-xl shadow-neon-blue hover:scale-[1.02] active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                    >
                        {appState.isLoading ? <Loader2 className="animate-spin" size={16} /> : <Navigation size={16} />}
                        {appState.isLoading ? "GRID SYNCING..." : "INITIATE TACTICAL ROUTE"}
                    </button>
                </div>

                {/* 📊 Intelligence Dashboard */}
                <AnimatePresence mode="wait">
                    {appState.routes.length > 0 && activeRoute && (
                        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                            <div className="flex gap-2">
                                {appState.routes.map((r, i) => (
                                    <button
                                        key={r.id}
                                        onClick={() => setAppState(p => ({ ...p, selectedRouteIdx: i }))}
                                        className={`flex-1 p-3 rounded-xl border font-head text-[10px] tracking-tighter transition-all ${appState.selectedRouteIdx === i ? 'bg-primary text-dark border-primary' : 'bg-transparent text-gray-500 border-white/10 hover:bg-white/5'}`}
                                    >
                                        PATH {i + 1} ({r.score}%)
                                    </button>
                                ))}
                            </div>

                            <div className="glass p-6 border-white/10 space-y-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="text-[10px] uppercase text-gray-400 font-head tracking-widest">Safety Score</div>
                                        <div className="text-5xl font-head font-black tracking-tighter" style={{ color: activeRoute.color }}>{activeRoute.score}%</div>
                                    </div>
                                    <div className={`px-4 py-1.5 rounded-full border text-[10px] font-head font-bold ${activeRoute.type === 'DANGEROUS' ? 'bg-secondary/10 text-secondary border-secondary/30' : 'bg-success/10 text-success border-success/30'}`}>
                                        {activeRoute.type}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center gap-3">
                                        <Clock size={16} className="text-primary" />
                                        <div className="text-sm font-head text-white font-bold">{activeRoute.duration}m</div>
                                    </div>
                                    <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center gap-3">
                                        <Ruler size={16} className="text-primary" />
                                        <div className="text-sm font-head text-white font-bold">{activeRoute.distance}km</div>
                                    </div>
                                </div>

                                <div className="space-y-2 pb-2">
                                    <p className="text-[10px] uppercase text-primary font-head tracking-tighter mb-4">Neural Factor Breakdown</p>
                                    {activeRoute.factors.length > 0 ? activeRoute.factors.map((f, i) => (
                                        <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-l-4 border-white/10" style={{ borderLeftColor: activeRoute.color }}>
                                            <f.icon size={14} className={f.color} />
                                            <span className="text-[11px] text-gray-300 font-body">{f.text}</span>
                                        </div>
                                    )) : (
                                        <div className="p-4 bg-success/5 border border-success/20 rounded-xl text-success text-[11px] italic font-body">
                                            "Neural grid analysis confirms zero active threats for current transit window."
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* 🗺️ RIGHT: LIVE INTELLIGENCE MAP */}
            <div className="flex-1 glass overflow-hidden relative border border-white/10 rounded-2xl shadow-2xl min-h-[500px]">
                <MapContainer center={center} zoom={5} className="h-full w-full">
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />

                    <MapController bounds={activeRoute ? activeRoute.geometry : null} center={center} />

                    {/* DYNAMIC RISK ZONES Rendering */}
                    {appState.riskZones.map((zone, i) => (
                        <Circle
                            key={i}
                            center={[zone.coordinates.lat, zone.coordinates.lng]}
                            radius={zone.radius}
                            pathOptions={{
                                color: zone.severity === 'CRITICAL' ? '#ff003c' : (zone.severity === 'HIGH' ? '#ff6600' : '#ffcc00'),
                                fillColor: zone.severity === 'CRITICAL' ? '#ff003c' : (zone.severity === 'HIGH' ? '#ff6600' : '#ffcc00'),
                                fillOpacity: 0.15,
                                className: zone.severity === 'CRITICAL' ? 'blinking-zone' : ''
                            }}
                        >
                            <Popup>
                                <div className="text-[10px] space-y-1 font-head min-w-[120px]">
                                    <p className="font-bold text-secondary uppercase border-b border-white/10 pb-1 mb-1">{zone.severity} THREAT</p>
                                    <p className="text-gray-300">Analysis: {zone.riskTypes.join(", ")}</p>
                                    <div className="flex items-center gap-2 mt-2 pt-1 border-t border-white/10 text-[8px] text-primary">
                                        <Clock size={8} /> Active: {zone.startTime} - {zone.endTime}
                                    </div>
                                </div>
                            </Popup>
                        </Circle>
                    ))}

                    {/* ROUTE RENDERING */}
                    {appState.routes.map((r, i) => (
                        <Polyline
                            key={i}
                            positions={r.geometry}
                            eventHandlers={{ click: () => setAppState(p => ({ ...p, selectedRouteIdx: i })) }}
                            pathOptions={{
                                color: i === appState.selectedRouteIdx ? r.color : 'white',
                                weight: i === appState.selectedRouteIdx ? 7 : 3,
                                opacity: i === appState.selectedRouteIdx ? 1 : 0.1,
                                className: i === appState.selectedRouteIdx ? (r.type === 'DANGEROUS' ? 'blinking' : 'flowing') : ''
                            }}
                        />
                    ))}

                    {activeRoute && (
                        <>
                            <Marker position={activeRoute.geometry[0]} />
                            <Marker position={activeRoute.geometry[activeRoute.geometry.length - 1]} />
                        </>
                    )}
                </MapContainer>
            </div>

            {/* 📋 RISK CONTROL MODAL (Fixed) */}
            <AnimatePresence>
                {appState.showRiskModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[3000] bg-dark/95 flex items-center justify-center p-6 bg-grid-pattern">
                        <div className="glass w-full max-w-2xl p-8 space-y-8 border-secondary/30 relative">
                            <button onClick={() => setAppState(p => ({ ...p, showRiskModal: false }))} className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors">
                                <X size={28} />
                            </button>

                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-secondary/10 text-secondary rounded-xl border border-secondary/20"><AlertTriangle size={24} /></div>
                                <div>
                                    <h2 className="text-2xl font-head tracking-widest text-white uppercase">Critical Grid Update</h2>
                                    <p className="text-[10px] text-gray-500 font-head uppercase tracking-widest">Global Risk Input v2.4</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] text-primary font-head uppercase">Sector / City</label>
                                        <select value={riskForm.city} onChange={e => setRiskForm({ ...riskForm, city: e.target.value })} className="w-full bg-white/5 border border-white/10 p-3 rounded-lg text-white font-head text-xs">
                                            <option value="">Select Target City</option>
                                            {appState.cities.map(c => <option key={c._id} value={c.name} className="bg-dark">{c.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] text-primary font-head uppercase">Specific Geographic Point</label>
                                        <input type="text" placeholder="e.g. Red Light District, Highway 5" value={riskForm.place} onChange={e => setRiskForm({ ...riskForm, place: e.target.value })} className="w-full bg-white/5 border border-white/10 p-3 rounded-lg text-white font-head text-xs outline-none" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] text-primary font-head uppercase">Threat Severity</label>
                                        <select value={riskForm.severity} onChange={e => setRiskForm({ ...riskForm, severity: e.target.value })} className="w-full bg-white/5 border border-white/10 p-3 rounded-lg text-white font-head text-xs">
                                            <option value="LOW">LOW</option>
                                            <option value="MEDIUM">MEDIUM</option>
                                            <option value="HIGH">HIGH</option>
                                            <option value="CRITICAL">CRITICAL</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-2">
                                            <label className="text-[10px] text-primary font-head uppercase">Active From</label>
                                            <input type="time" value={riskForm.startTime} onChange={e => setRiskForm({ ...riskForm, startTime: e.target.value })} className="w-full bg-white/5 border border-white/10 p-2.5 rounded-lg text-white text-xs" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] text-primary font-head uppercase">Active Until</label>
                                            <input type="time" value={riskForm.endTime} onChange={e => setRiskForm({ ...riskForm, endTime: e.target.value })} className="w-full bg-white/5 border border-white/10 p-2.5 rounded-lg text-white text-xs" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] text-primary font-head uppercase">Risk Classification</label>
                                        <div className="max-h-36 overflow-y-auto custom-scrollbar bg-white/5 border border-white/10 rounded-lg p-3">
                                            {RISK_TYPES.map(t => (
                                                <label key={t} className="flex items-center gap-2 text-[10px] text-gray-500 mb-2 cursor-pointer hover:text-white">
                                                    <input type="checkbox" checked={riskForm.riskTypes.includes(t)} onChange={() => {
                                                        const types = riskForm.riskTypes.includes(t) ? riskForm.riskTypes.filter(x => x !== t) : [...riskForm.riskTypes, t];
                                                        setRiskForm({ ...riskForm, riskTypes: types });
                                                    }} />
                                                    {t}
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button onClick={handleUploadRisk} className="w-full py-4 bg-secondary text-white font-head font-bold text-xs rounded-xl shadow-neon-red hover:scale-[1.02] active:scale-95 transition-all">
                                BROADCAST EMERGENCY THREAT DATA
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <style>{`
                .flowing { stroke-dasharray: 8, 16; animation: flow 20s linear infinite; }
                .blinking { animation: blink 1.5s ease-in-out infinite; }
                .blinking-zone { animation: pulse-ring 2s cubic-bezier(0.24, 0, 0.38, 1) infinite; }
                @keyframes flow { to { stroke-dashoffset: -1000; } }
                @keyframes blink { 0%, 100% { opacity: 1; stroke-width: 7; } 50% { opacity: 0.3; stroke-width: 10; } }
                @keyframes pulse-ring { 0% { opacity: 0.6; } 50% { opacity: 0.2; } 100% { opacity: 0.6; } }
                .leaflet-container { background: #020617 !important; }
                .leaflet-tile-pane { filter: invert(100%) hue-rotate(180deg) brightness(85%) contrast(100%); }
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 10px; }
            `}</style>
        </div>
    );
};

export default RouteMap;
