const express = require('express');
const router = express.Router();
const cityController = require('../controllers/cityController');

router.get('/', cityController.getCities);
router.post('/upload', cityController.uploadCity);
router.post('/analyze-road', cityController.analyzeRoad);
router.post('/predict-risk', cityController.predictRisk);
router.post('/system-scan', cityController.systemScan);
router.post('/optimize-route', cityController.optimizeRoute);
router.get('/risk-zones', cityController.getRiskZones);
router.post('/risk-zones', cityController.addRiskZone);

module.exports = router;
