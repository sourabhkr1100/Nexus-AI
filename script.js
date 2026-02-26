// DOM Elements
const navItems = document.querySelectorAll('.nav-item');
const pages = document.querySelectorAll('.page');
const timeDisplay = document.getElementById('current-time');
const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const micBtn = document.getElementById('mic-btn');
const camGrid = document.getElementById('camera-grid');
const citySelector = document.getElementById('city-selector');
const routeDetails = document.getElementById('route-details');
const routeContent = document.getElementById('route-content');
const uploadForm = document.getElementById('upload-form');
const uploadStatus = document.getElementById('upload-status');
const runSimBtn = document.getElementById('run-sim');
const simProgress = document.getElementById('sim-progress');
const simStatusText = document.getElementById('sim-status-text');
const predictionData = document.getElementById('prediction-data');
const startScanBtn = document.getElementById('start-scan-btn');
const scanOverlay = document.getElementById('scan-overlay');
const scanLog = document.getElementById('scan-log');
const threatCountDisp = document.getElementById('threat-count');

// State
let currentCity = 'delhi';
let map;
let markers = [];
let routeLines = [];

// City Data Coordinates (Sample)
const cityCoords = {
    delhi: [28.6139, 77.2090],
    mumbai: [19.0760, 72.8777],
    bokaro: [23.6693, 86.1511],
    ramgarh: [23.6264, 85.5174],
    chandanpura: [23.7000, 86.1000] // Estimated
};

// Route Data
const cityRoutes = {
    delhi: [
        { path: [[28.6139, 77.2090], [28.6324, 77.2187]], safe: true, info: "Safe route recommended. Low traffic. High hospital density." },
        { path: [[28.6139, 77.2090], [28.5823, 77.2344]], safe: false, reason: "High crime area historical data. Poor lighting detected." }
    ],
    mumbai: [
        { path: [[19.0760, 72.8777], [19.0330, 72.8515]], safe: true, info: "Major highway. Heavy police presence." },
        { path: [[19.0760, 72.8777], [19.0820, 72.9100]], safe: false, reason: "Flood risk area. No petrol pump nearby." }
    ],
    bokaro: [
        { path: [[23.6693, 86.1511], [23.6500, 86.1800]], safe: true, info: "Safe route. Industry perimeter security active." },
        { path: [[23.6693, 86.1511], [23.6800, 86.1200]], safe: false, reason: "Accident history high. Heavy vehicle movement." }
    ]
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    updateClock();
    setInterval(updateClock, 1000);
    initNav();
    initCams();
    initMap();
    initDashboard();
});

// Navigation
function initNav() {
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const pageId = item.getAttribute('data-page');
            
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');

            pages.forEach(p => {
                p.classList.remove('active');
                if (p.id === pageId) p.classList.add('active');
            });

            // Special handling for Leaflet map resize
            if (pageId === 'route-map' && map) {
                setTimeout(() => map.invalidateSize(), 100);
            }
        });
    });
}

// Clock
function updateClock() {
    const now = new Date();
    timeDisplay.textContent = now.toLocaleTimeString('en-US', { hour12: false });
}

// Dashboard
function initDashboard() {
    // Activity Chart (Simplified Canvas Drawing)
    const ctx = document.getElementById('activity-chart').getContext('2d');
    let points = [];
    for(let i=0; i<50; i++) points.push(Math.random() * 50 + 25);

    function drawChart() {
        ctx.clearRect(0, 0, 400, 250);
        ctx.strokeStyle = '#00f2ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 250 - points[0]);
        for(let i=1; i<points.length; i++) {
            const x = (i / points.length) * 400;
            const y = 250 - points[i];
            ctx.lineTo(x, y);
        }
        ctx.stroke();
        
        points.shift();
        points.push(Math.random() * 50 + 25);
        requestAnimationFrame(drawChart);
    }
    drawChart();

    // Live Feed
    const feed = document.getElementById('live-feed');
    setInterval(() => {
        const events = [
            "Regional scan: 100% complete.",
            "Weather update: Normal conditions.",
            "Traffic flow optimal in Sector 9.",
             "Threat detection: 0 active incidents.",
             "System health: 99.8% stability."
        ];
        const entry = document.createElement('div');
        entry.className = 'feed-entry';
        entry.textContent = `[${new Date().toLocaleTimeString()}] ${events[Math.floor(Math.random() * events.length)]}`;
        feed.prepend(entry);
        if(feed.children.length > 10) feed.removeChild(feed.lastChild);
    }, 4000);
}

// AI Assistant
sendBtn.addEventListener('click', handleChat);
userInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleChat(); });

async function handleChat() {
    const text = userInput.value.trim();
    if (!text) return;

    addMessage(text, 'user');
    userInput.value = '';

    // Typing delay simulation
    await new Promise(r => setTimeout(r, 1000));
    
    let response = "I am processing your request. Based on current data, the safety parameters are within normal range.";
    if (text.toLowerCase().includes('status')) response = "All systems operational. National grid status: SECURE.";
    if (text.toLowerCase().includes('delhi')) response = "Analyzing Delhi sector. 3 unsafe routes detected. Recommending alternative paths.";
    if (text.toLowerCase().includes('safety')) response = "Safety level is currently HIGH. AI monitoring active across 4,892 cameras.";

    addMessage(response, 'ai');
}

function addMessage(text, side) {
    const msg = document.createElement('div');
    msg.className = `message ${side}`;
    msg.innerHTML = `<div class="bubble">${text}</div>`;
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
}

micBtn.addEventListener('click', () => {
    micBtn.classList.toggle('active');
    if(micBtn.classList.contains('active')) {
        userInput.value = "Listening...";
        setTimeout(() => {
            userInput.value = "Show safe routes in Delhi";
            micBtn.classList.remove('active');
        }, 2000);
    }
});

// Surveillance
function initCams() {
    const locations = ["Delhi-Gate", "Mumbai-Colaba", "Bokaro-Sector4", "Ramgarh-NH33", "Chandan-Main", "Delhi-S2", "Mumbai-Terminal", "Bokaro-Plant"];
    locations.forEach((loc, i) => {
        const cam = document.createElement('div');
        cam.className = `cam-box ${i === 2 || i === 5 ? 'danger' : ''}`;
        cam.innerHTML = `
            <div class="cam-overlay">
                <span>CAM-${100 + i} | ${loc}</span>
                <span class="live-indicator"><span class="dot"></span> LIVE</span>
            </div>
            <video class="cam-video" autoplay muted loop>
                <source src="https://assets.mixkit.co/videos/preview/mixkit-city-traffic-at-night-vertical-shot-16345-large.mp4" type="video/mp4">
            </video>
            <div class="cam-info">AI Monitoring active | Thermal: Norm | Motion: High</div>
        `;
        camGrid.appendChild(cam);
    });
}

// Map
function initMap() {
    map = L.map('map').setView(cityCoords.delhi, 13);
    
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    citySelector.addEventListener('change', () => {
        const city = citySelector.value;
        const coords = cityCoords[city];
        if (coords) {
            map.flyTo(coords, 13);
            drawRoutes(city);
        }
    });

    drawRoutes('delhi');
}

function drawRoutes(city) {
    // Clear previous
    routeLines.forEach(l => map.removeLayer(l));
    routeLines = [];

    const routes = cityRoutes[city] || [];
    routes.forEach(r => {
        const color = r.safe ? '#00ff88' : '#ff003c';
        const polyline = L.polyline(r.path, {
            color: color,
            weight: 6,
            opacity: 0.8,
            dashArray: r.safe ? 'none' : '10, 10'
        }).addTo(map);

        polyline.on('click', () => {
            routeDetails.classList.remove('hidden');
            routeContent.innerHTML = `
                <p><strong>Status:</strong> ${r.safe ? '<span style="color:#00ff88">SECURE</span>' : '<span style="color:#ff003c">UNSAFE</span>'}</p>
                <p><strong>Intelligence:</strong> ${r.safe ? r.info : r.reason}</p>
                <p><strong>Risk Meter:</strong></p>
                <div class="meter-bg"><div class="meter-fill" style="width: ${r.safe ? '10%' : '85%'}; background: ${color}"></div></div>
            `;
        });
        routeLines.push(polyline);
    });
}

// Data Upload
uploadForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = uploadForm.querySelector('button');
    btn.textContent = "Processing...";
    setTimeout(() => {
        btn.textContent = "Initialize Upload";
        uploadStatus.classList.remove('hidden');
        setTimeout(() => uploadStatus.classList.add('hidden'), 3000);
    }, 2000);
});

// Risk Simulator
runSimBtn.addEventListener('click', () => {
    runSimBtn.disabled = true;
    simProgress.classList.remove('hidden');
    predictionData.classList.add('hidden');
    
    const steps = ["Analyzing traffic patterns...", "Analyzing crime historical data...", "Checking weather forecasts...", "Predicting future risk...", "Finalizing simulation..."];
    let i = 0;
    
    const interval = setInterval(() => {
        simStatusText.textContent = steps[i];
        i++;
        if(i >= steps.length) {
            clearInterval(interval);
            simStatusText.textContent = "Simulation Complete.";
            predictionData.classList.remove('hidden');
            runSimBtn.disabled = false;
            
            // Randomly turn some routes red on map
            routeLines.forEach(line => {
                if(Math.random() > 0.5) line.setStyle({color: '#ff003c', dashArray: '10,10'});
            });
        }
    }, 1000);
});

// System Scan
startScanBtn.addEventListener('click', () => {
    scanOverlay.classList.remove('hidden');
    let count = 0;
    const interval = setInterval(() => {
        count += Math.floor(Math.random() * 5);
        threatCountDisp.textContent = count;
        if(count > 42) {
            clearInterval(interval);
            setTimeout(() => {
                scanOverlay.classList.add('hidden');
                showScanResults();
            }, 1000);
        }
    }, 100);
});

function showScanResults() {
    scanLog.classList.remove('hidden');
    scanLog.innerHTML = `
        <h3>AI SCAN REPORT</h3>
        <p>[CRITICAL] 42 Risk anomalies detected across Northern Sector.</p>
        <p>[INFO] Power grid synchronization optimal.</p>
        <p>[ACTION] Emergency units dispatched to Mumbai S-12.</p>
        <button onclick="this.parentElement.classList.add('hidden')" style="margin-top:15px">DISMISS</button>
    `;
}
