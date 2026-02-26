const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// In-memory store — used when MongoDB is unavailable (presentation fallback)
let dbMode = 'mongo'; // will switch to 'memory' on connection failure

const inMemoryDB = {
    users: [
        { _id: '1', username: 'Admin', email: 'admin@nexus.gov', password: '$2b$10$Ejis1LI3EH2PO3Xya5Go5uNN6YzK2FlM.MjonYixpzeFEXiD4sAXcu' } // password: admin123
    ],
    cities: [
        { _id: '1', name: 'Delhi', state: 'Delhi (UT)', crimeRate: 8, trafficLevel: 9, petrolPumps: 7, hospitals: 8, roadCondition: 6, emergencyAccess: 7, lat: 28.6139, lng: 77.2090 },
        { _id: '2', name: 'Mumbai', state: 'Maharashtra', crimeRate: 5, trafficLevel: 10, petrolPumps: 8, hospitals: 9, roadCondition: 7, emergencyAccess: 6, lat: 19.0760, lng: 72.8777 },
        { _id: '3', name: 'Bokaro', state: 'Jharkhand', crimeRate: 3, trafficLevel: 4, petrolPumps: 5, hospitals: 6, roadCondition: 8, emergencyAccess: 5, lat: 23.6693, lng: 86.1511 },
        { _id: '4', name: 'Ramgarh', state: 'Jharkhand', crimeRate: 4, trafficLevel: 3, petrolPumps: 4, hospitals: 4, roadCondition: 5, emergencyAccess: 4, lat: 23.6264, lng: 85.5174 },
        { _id: '5', name: 'Chandanpura', state: 'Jharkhand', crimeRate: 2, trafficLevel: 2, petrolPumps: 3, hospitals: 3, roadCondition: 4, emergencyAccess: 3, lat: 23.7000, lng: 86.1000 },
        { _id: '6', name: 'Bangalore', state: 'Karnataka', crimeRate: 3, trafficLevel: 9, petrolPumps: 9, hospitals: 10, roadCondition: 7, emergencyAccess: 8, lat: 12.9716, lng: 77.5946 },
        { _id: '7', name: 'Chennai', state: 'Tamil Nadu', crimeRate: 4, trafficLevel: 7, petrolPumps: 8, hospitals: 9, roadCondition: 8, emergencyAccess: 8, lat: 13.0827, lng: 80.2707 },
        { _id: '8', name: 'Kolkata', state: 'West Bengal', crimeRate: 6, trafficLevel: 8, petrolPumps: 6, hospitals: 7, roadCondition: 5, emergencyAccess: 6, lat: 22.5726, lng: 88.3639 },
        { _id: '9', name: 'Hyderabad', state: 'Telangana', crimeRate: 3, trafficLevel: 6, petrolPumps: 8, hospitals: 9, roadCondition: 9, emergencyAccess: 8, lat: 17.3850, lng: 78.4867 },
        { _id: '10', name: 'Ahmedabad', state: 'Gujarat', crimeRate: 2, trafficLevel: 5, petrolPumps: 9, hospitals: 8, roadCondition: 9, emergencyAccess: 7, lat: 23.0225, lng: 72.5714 },
        { _id: '11', name: 'Pune', state: 'Maharashtra', crimeRate: 3, trafficLevel: 7, petrolPumps: 7, hospitals: 8, roadCondition: 7, emergencyAccess: 7, lat: 18.5204, lng: 73.8567 },
        { _id: '12', name: 'Jaipur', state: 'Rajasthan', crimeRate: 4, trafficLevel: 6, petrolPumps: 6, hospitals: 7, roadCondition: 7, emergencyAccess: 6, lat: 26.9124, lng: 75.7873 },
        { _id: '13', name: 'Lucknow', state: 'Uttar Pradesh', crimeRate: 5, trafficLevel: 6, petrolPumps: 5, hospitals: 6, roadCondition: 6, emergencyAccess: 6, lat: 26.8467, lng: 80.9462 },
        { _id: '14', name: 'Patna', state: 'Bihar', crimeRate: 7, trafficLevel: 7, petrolPumps: 4, hospitals: 5, roadCondition: 4, emergencyAccess: 5, lat: 25.5941, lng: 85.1376 },
        { _id: '15', name: 'Ranchi', state: 'Jharkhand', crimeRate: 4, trafficLevel: 5, petrolPumps: 5, hospitals: 6, roadCondition: 6, emergencyAccess: 6, lat: 23.3441, lng: 85.3096 }
    ],
    riskZones: []
};

// Expose in-memory DB to routes
app.locals.inMemoryDB = inMemoryDB;
app.locals.dbMode = dbMode;

// Routes
const authRoutes = require('./routes/authRoutes');
const cityRoutes = require('./routes/cityRoutes');
app.use('/api/auth', authRoutes);
app.use('/api/cities', cityRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', dbMode: app.locals.dbMode, timestamp: new Date() });
});

// Database Connection — graceful fallback
mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    .then(() => {
        console.log('✅ Connected to MongoDB');
        app.locals.dbMode = 'mongo';
    })
    .catch(err => {
        console.warn('⚠️  MongoDB unavailable — switching to in-memory mode (presentation fallback)');
        console.warn('   Reason:', err.message);
        app.locals.dbMode = 'memory';
    });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 NEXUS AI Server running on port ${PORT}`);
});
