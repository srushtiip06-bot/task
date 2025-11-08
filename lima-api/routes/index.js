const express = require("express");

const labourRoutes = require('./labourRoutes');
const siteRoutes = require('./siteRoutes');
const attendanceRoutes = require('./attendanceRoutes');
const managerRoutes = require('./managerRoutes');
const paymentRoutes = require('./paymentRoutes');
const rentedInventoryRoutes = require('./rentedInventoryRoutes');
const inventoryRoutes = require('./inventoryRoutes');

const router = express.Router();

router.use(labourRoutes)
router.use(siteRoutes)
router.use(paymentRoutes)
router.use(managerRoutes)
router.use(rentedInventoryRoutes)
router.use(inventoryRoutes)
router.use(attendanceRoutes)

module.exports = router