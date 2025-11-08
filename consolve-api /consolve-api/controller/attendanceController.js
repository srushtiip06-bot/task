const attendanceService = require("../service/attendanceService");

exports.updateLabourWages = async (req, res) => {
    const { labour, site } = req.body;
    try {
        await attendanceService.updateLabourWages(labour, site);
        res.status(200).json({ message: "Labour wages updated successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.attendanceDates = async (req, res) => {
    const { site } = req.body;
    try {
        const dates = await attendanceService.getAttendanceDates(site);
        res.status(200).json(dates);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}
exports.getAttendance = async (req, res) => {
    const { site, date } = req.body;
    try {
        const attendance = await attendanceService.getAttendance(site, date);
        res.status(200).json(attendance);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.addLabourAttendance = async (req, res) => {
    // const { site, date, labourId } = req.params;
    const { site, date, labourId, updates } = req.body;
    try {
        const result = await attendanceService.addLabourAttendance(site, date, labourId, updates);
        if (result) {
            res.status(200).json({ message: "Labour attendance processed successfully" });
        } else {
            res.status(500).json({ error: "Failed to process attendance" });
        }
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.reUpdateLabourWages = async (req, res) => {
    const { site, date, labourID, updates } = req.body;
    try {
        const result = await attendanceService.reUpdateLabourWages(site, date, labourID, updates);
        if (result) {
            res.status(200).json({ message: "Labour wages re-updated successfully" });
        } else {
            res.status(404).json({ error: "No previous attendance data found" });
        }
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.markLabourAbsent = async (req, res) => {
    const { site, date, labourID } = req.body;
    try {
        const result = await attendanceService.markLabourAbsent(site, date, labourID);
        if (result) {
            res.status(200).json({ message: "Labour marked absent and wages adjusted successfully" });
        } else {
            res.status(404).json({ error: "No previous attendance data found" });
        }
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.getLabourAttendanceHistory = async (req, res) => {
    const { labourId } = req.body;
    try {
        const attendanceHistory = await attendanceService.getLabourAttendanceHistory(labourId);
        res.status(200).json(attendanceHistory);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}