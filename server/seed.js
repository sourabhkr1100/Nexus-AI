const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });
const City = require('./models/City');

const cities = [
    { name: 'Delhi', crimeRate: 8, trafficLevel: 9, petrolPumps: 7, hospitals: 8, roadCondition: 6, emergencyAccess: 7, lat: 28.6139, lng: 77.2090 },
    { name: 'Mumbai', crimeRate: 5, trafficLevel: 10, petrolPumps: 8, hospitals: 9, roadCondition: 7, emergencyAccess: 6, lat: 19.0760, lng: 72.8777 },
    { name: 'Bokaro', crimeRate: 3, trafficLevel: 4, petrolPumps: 5, hospitals: 6, roadCondition: 8, emergencyAccess: 5, lat: 23.6693, lng: 86.1511 },
    { name: 'Ramgarh', crimeRate: 4, trafficLevel: 3, petrolPumps: 4, hospitals: 4, roadCondition: 5, emergencyAccess: 4, lat: 23.6264, lng: 85.5174 },
    { name: 'Chandanpura', crimeRate: 2, trafficLevel: 2, petrolPumps: 3, hospitals: 3, roadCondition: 4, emergencyAccess: 3, lat: 23.7000, lng: 86.1000 },
    { name: 'Bangalore', crimeRate: 3, trafficLevel: 9, petrolPumps: 9, hospitals: 10, roadCondition: 7, emergencyAccess: 8, lat: 12.9716, lng: 77.5946 },
    { name: 'Chennai', crimeRate: 4, trafficLevel: 7, petrolPumps: 8, hospitals: 9, roadCondition: 8, emergencyAccess: 8, lat: 13.0827, lng: 80.2707 },
    { name: 'Kolkata', crimeRate: 6, trafficLevel: 8, petrolPumps: 6, hospitals: 7, roadCondition: 5, emergencyAccess: 6, lat: 22.5726, lng: 88.3639 },
    { name: 'Hyderabad', crimeRate: 3, trafficLevel: 6, petrolPumps: 8, hospitals: 9, roadCondition: 9, emergencyAccess: 8, lat: 17.3850, lng: 78.4867 },
    { name: 'Ahmedabad', crimeRate: 2, trafficLevel: 5, petrolPumps: 9, hospitals: 8, roadCondition: 9, emergencyAccess: 7, lat: 23.0225, lng: 72.5714 },
    { name: 'Pune', crimeRate: 3, trafficLevel: 7, petrolPumps: 7, hospitals: 8, roadCondition: 7, emergencyAccess: 7, lat: 18.5204, lng: 73.8567 },
    { name: 'Jaipur', crimeRate: 4, trafficLevel: 6, petrolPumps: 6, hospitals: 7, roadCondition: 7, emergencyAccess: 6, lat: 26.9124, lng: 75.7873 },
    { name: 'Lucknow', crimeRate: 5, trafficLevel: 6, petrolPumps: 5, hospitals: 6, roadCondition: 6, emergencyAccess: 6, lat: 26.8467, lng: 80.9462 },
    { name: 'Patna', crimeRate: 7, trafficLevel: 7, petrolPumps: 4, hospitals: 5, roadCondition: 4, emergencyAccess: 5, lat: 25.5941, lng: 85.1376 },
    { name: 'Ranchi', crimeRate: 4, trafficLevel: 5, petrolPumps: 5, hospitals: 6, roadCondition: 6, emergencyAccess: 6, lat: 23.3441, lng: 85.3096 }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Uplink established for seeding...');

        await City.deleteMany({});
        console.log('Wiping existing intelligence...');

        await City.insertMany(cities);
        console.log('New city intelligence synchronized successfully!');

        process.exit();
    } catch (err) {
        console.error('Seeding error:', err);
        process.exit(1);
    }
};

seedDB();
