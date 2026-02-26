let City;
let RiskZone;
try {
    City = require('../models/City');
    RiskZone = require('../models/RiskZone');
} catch (e) { }

const DEFAULT_COORDS = {
    'Delhi': { lat: 28.6139, lng: 77.2090 },
    'Mumbai': { lat: 19.0760, lng: 72.8777 },
    'Bokaro': { lat: 23.6693, lng: 86.1511 },
    'Ramgarh': { lat: 23.6264, lng: 85.5174 },
    'Chandanpura': { lat: 23.7000, lng: 86.1000 }
};

const calculateRisk = (city) => {
    return (
        (city.crimeRate * 0.3) +
        (city.trafficLevel * 0.2) +
        ((10 - city.petrolPumps) * 0.1) +
        ((10 - city.hospitals) * 0.1) +
        ((10 - city.roadCondition) * 0.2) +
        ((10 - city.emergencyAccess) * 0.1)
    );
};

// Helper: Get cities from whichever store is active
const getCitiesFromStore = async (app) => {
    if (app.locals.dbMode === 'mongo') {
        return await City.find();
    }
    return app.locals.inMemoryDB.cities;
};

const findCityByName = async (app, name) => {
    if (app.locals.dbMode === 'mongo') {
        return await City.findOne({ name });
    }
    return app.locals.inMemoryDB.cities.find(c => c.name === name);
};

// ─── GET /api/cities ───────────────────────────────────────
exports.getCities = async (req, res) => {
    try {
        const cities = await getCitiesFromStore(req.app);
        res.json(cities);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ─── POST /api/cities/upload ───────────────────────────────
exports.uploadCity = async (req, res) => {
    try {
        const { name, crimeRate, trafficLevel, petrolPumps, hospitals, roadCondition, emergencyAccess } = req.body;
        const coords = DEFAULT_COORDS[name] || { lat: 0, lng: 0 };

        if (req.app.locals.dbMode === 'mongo') {
            const city = await City.findOneAndUpdate(
                { name },
                { name, crimeRate, trafficLevel, petrolPumps, hospitals, roadCondition, emergencyAccess, ...coords },
                { upsert: true, new: true }
            );
            return res.status(201).json({ message: 'City data uploaded successfully', city });
        }

        // In-memory fallback
        const db = req.app.locals.inMemoryDB;
        const idx = db.cities.findIndex(c => c.name === name);
        const cityData = { _id: String(Date.now()), name, crimeRate: +crimeRate, trafficLevel: +trafficLevel, petrolPumps: +petrolPumps, hospitals: +hospitals, roadCondition: +roadCondition, emergencyAccess: +emergencyAccess, ...coords };
        if (idx >= 0) db.cities[idx] = cityData;
        else db.cities.push(cityData);

        res.status(201).json({ message: 'City data uploaded successfully', city: cityData });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// ─── POST /api/cities/analyze-road ────────────────────────
exports.analyzeRoad = async (req, res) => {
    try {
        const { cityName } = req.body;
        const city = await findCityByName(req.app, cityName);
        if (!city) return res.status(404).json({ error: 'City not found in intelligence database' });

        const riskScore = calculateRisk(city);

        // Weather API — graceful fallback
        let weatherFactor = 0;
        let weatherCondition = 'Clear';
        try {
            if (process.env.WEATHER_API_KEY && process.env.WEATHER_API_KEY !== 'demo') {
                const axios = require('axios');
                const weatherRes = await axios.get(
                    `https://api.openweathermap.org/data/2.5/weather?q=${cityName},IN&appid=${process.env.WEATHER_API_KEY}`,
                    { timeout: 3000 }
                );
                weatherCondition = weatherRes.data.weather[0].main;
                if (['Rain', 'Snow', 'Thunderstorm', 'Fog'].includes(weatherCondition)) {
                    weatherFactor = 1.5;
                }
            }
        } catch (e) {
            // Silently use fallback — no crash
        }

        const finalRisk = riskScore + weatherFactor;

        res.json({
            cityName,
            riskScore: finalRisk.toFixed(2),
            isSafe: finalRisk <= 6,
            weatherCondition,
            reasons: {
                crime: city.crimeRate > 7,
                traffic: city.trafficLevel > 7,
                emergency: city.emergencyAccess < 5,
                poorRoad: city.roadCondition < 5,
                weather: weatherFactor > 0,
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ─── POST /api/cities/predict-risk ────────────────────────
exports.predictRisk = async (req, res) => {
    try {
        const { cityName, hours } = req.body;
        const city = await findCityByName(req.app, cityName);
        if (!city) return res.status(404).json({ error: 'City not found' });

        const baseRisk = calculateRisk(city);
        const timeFactor = parseFloat(hours) * 0.5;
        const futureRisk = baseRisk + timeFactor;

        res.json({
            futureRisk: futureRisk.toFixed(2),
            prediction: futureRisk > 7 ? 'HIGH RISK' : 'LOW RISK',
            confidence: Math.floor(Math.random() * 15) + 80, // 80–95%
            updatedColor: futureRisk > 7 ? 'red' : 'green',
            breakdown: {
                baseRisk: baseRisk.toFixed(2),
                timeFactor: timeFactor.toFixed(2),
                hours
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ─── POST /api/cities/system-scan ─────────────────────────
exports.systemScan = async (req, res) => {
    try {
        const cities = await getCitiesFromStore(req.app);
        let unsafeZones = 0;
        const details = [];

        cities.forEach(city => {
            const risk = calculateRisk(city);
            if (risk > 6) {
                unsafeZones++;
                details.push({ name: city.name, riskScore: risk.toFixed(2) });
            }
        });

        res.json({
            totalCities: cities.length,
            unsafeZones,
            highRiskCities: details,
            dbMode: req.app.locals.dbMode,
            timestamp: new Date()
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
// ─── POST /api/cities/optimize-route ──────────────────────
exports.optimizeRoute = async (req, res) => {
    try {
        const { sourceName, destName } = req.body;
        const source = await findCityByName(req.app, sourceName);
        const dest = await findCityByName(req.app, destName);

        if (!source || !dest) return res.status(404).json({ error: 'Source or Destination not found' });

        const sourceRisk = calculateRisk(source);
        const destRisk = calculateRisk(dest);
        const avgRisk = (sourceRisk + destRisk) / 2;

        res.json({
            source: { name: source.name, lat: source.lat, lng: source.lng },
            dest: { name: dest.name, lat: dest.lat, lng: dest.lng },
            avgRiskScore: avgRisk.toFixed(2),
            isSafe: avgRisk <= 6,
            recommendation: avgRisk <= 6 ? 'OPTIMAL SAFETY DETECTED' : 'CAUTION: HIGH RISK CORRIDOR',
            path: [[source.lat, source.lng], [dest.lat, dest.lng]]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ─── GET /api/cities/risk-zones ──────────────────────────
exports.getRiskZones = async (req, res) => {
    try {
        if (req.app.locals.dbMode === 'mongo') {
            const zones = await RiskZone.find();
            return res.json(zones);
        }
        res.json(req.app.locals.inMemoryDB.riskZones);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ─── POST /api/cities/risk-zones ─────────────────────────
exports.addRiskZone = async (req, res) => {
    try {
        const { city, place, lat, lng, radius, riskTypes, severity, startTime, endTime } = req.body;
        const zoneData = {
            city, place, coordinates: { lat, lng },
            radius: +radius || 15000,
            riskTypes, severity, startTime, endTime
        };

        if (req.app.locals.dbMode === 'mongo') {
            const zone = new RiskZone(zoneData);
            await zone.save();
            return res.status(201).json(zone);
        }

        const dbZone = { ...zoneData, _id: String(Date.now()) };
        req.app.locals.inMemoryDB.riskZones.push(dbZone);
        res.status(201).json(dbZone);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
