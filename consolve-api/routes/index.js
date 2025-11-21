const express = require("express");

const labourRoutes = require('./labourRoutes');
const siteRoutes = require('./siteRoutes');
const attendanceRoutes = require('./attendanceRoutes');
const managerRoutes = require('./managerRoutes');
const paymentRoutes = require('./paymentRoutes');
const rentedInventoryRoutes = require('./rentedInventoryRoutes');
const inventoryRoutes = require('./inventoryRoutes');
const aggregateRoutes = require('./aggregateRoutes');
const serviceRoutes = require('./serviceRoutes');
const chatRoutes = require('./chatRoutes');
const financeRoutes = require('./financeRoutes');
const taskRoutes = require('./taskRoutes');


const router = express.Router();

router.use(labourRoutes)
router.use(siteRoutes)
router.use(paymentRoutes)
router.use(managerRoutes)
router.use(rentedInventoryRoutes)
router.use(inventoryRoutes)
router.use(aggregateRoutes)
router.use(attendanceRoutes)
router.use('/services', serviceRoutes)
router.use(chatRoutes)
router.use('/Finance', financeRoutes)
router.use(taskRoutes)


module.exports = router