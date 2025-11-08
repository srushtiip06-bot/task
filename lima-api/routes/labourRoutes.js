const express = require("express");
const { addNewLabour, getAttLabourIDs, getAllLabours, makeLabourPayment } = require("../controller/labourController");

const router = express.Router();

router.get('/labours', getAllLabours);
router.post('/AttLabourIDs', getAttLabourIDs);
router.post('/labours/add', addNewLabour);

// router.post('/labours/attendance', addLabourAttendance);
router.post('/labours/payment', makeLabourPayment);

module.exports = router
 