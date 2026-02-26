const mongoose = require('mongoose');

const citySchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    crimeRate: { type: Number, required: true }, // 1-10
    trafficLevel: { type: Number, required: true }, // 1-10
    petrolPumps: { type: Number, required: true }, // 1-10
    hospitals: { type: Number, required: true }, // 1-10
    roadCondition: { type: Number, required: true }, // 1-10
    emergencyAccess: { type: Number, required: true }, // 1-10
    lat: { type: Number },
    lng: { type: Number },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('City', citySchema);
