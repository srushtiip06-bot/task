const express = require("express");
const { getAttendance, attendanceDates, updateLabourWages, addLabourAttendance, reUpdateLabourWages, markLabourAbsent, getLabourAttendanceHistory } = require("../controller/attendanceController");

const router = express.Router();

router.post('/attendance', addLabourAttendance);
router.post('/attendance/updateWages', updateLabourWages);
router.post('/attendance/reUpdateWages', reUpdateLabourWages);
router.post('/attendance/markAbsent', markLabourAbsent);
router.post('/attendanceDates', attendanceDates);
router.post('/attendance/date', getAttendance);
router.post('/attendance/history', getLabourAttendanceHistory);
module.exports = router 