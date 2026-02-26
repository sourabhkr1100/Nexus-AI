const mongoose = require('mongoose');

const riskZoneSchema = new mongoose.Schema({
    city: { type: String, required: true },
    place: { type: String, default: 'General Area' },
    coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
    },
    radius: { type: Number, default: 15000 }, // meters
    riskTypes: [{ type: String }],
    severity: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
    startTime: { type: String, default: '00:00' }, // HH:mm
    endTime: { type: String, default: '23:59' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('RiskZone', riskZoneSchema);
