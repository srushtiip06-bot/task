const express = require("express");
const serviceController = require("../controller/serviceController");

const router = express.Router();

// Add new service request
router.post("/add", serviceController.addService);

// Get all services
router.get("/all", serviceController.getAllServices);

// Check if site exists
router.get("/check-site/:siteName", serviceController.checkSiteExists);

// Get services by site name
router.get("/by-site/:siteName", serviceController.getServicesBySite);

module.exports = router; 