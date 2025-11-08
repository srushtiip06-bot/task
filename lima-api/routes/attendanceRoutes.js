const express = require("express");
const { getAttendance, attendanceDates, updateLabourWages, addLabourAttendance, reUpdateLabourWages, markLabourAbsent } = require("../controller/attendanceController");

const router = express.Router();

router.post('/attendance', addLabourAttendance);
router.post('/attendance/updateWages', updateLabourWages);
router.post('/attendance/reUpdateWages', reUpdateLabourWages);
router.post('/attendance/markAbsent', markLabourAbsent);
router.post('/attendanceDates', attendanceDates);
router.post('/attendance/date', getAttendance);
module.exports = router 