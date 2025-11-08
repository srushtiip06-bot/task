const labourService = require("../service/labourService");

exports.getAllLabours = async (req, res) => {
    try {
        const allLabours = await labourService.getAllLabours();
        res.status(200).json(allLabours);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}
exports.getAttLabourIDs = async (req, res) => {
    try {
        const { site, attendanceDate } = req.body;
        const labourIDs = await labourService.getAttLabourIDs(site, attendanceDate);
        res.status(200).json(labourIDs);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.addLabourAttendance = async (req, res) => {
    const { site, date, labourId, updates } = req.body;
    try {
        await labourService.addLabourAttendance(site, date, labourId, updates);
        res.status(200).json({ message: "Attendance added successfully" });
    } catch (e) {
        res.status(500).json({ errors: e.message });
    }
}

exports.addNewLabour = async (req, res) => {
    const { updates } = req.body;
    try {
        await labourService.addNewLabour(updates);
        res.status(200).json({ message: "Labour added successfully" });
    } catch (e) {
        res.status(500).json({ errors: e.message });
    }
}



exports.makeLabourPayment = async (req, res) => {
    const { labourId, updates } = req.body;
    try {
        await labourService.makeLabourPayment(labourId, updates);
        res.status(200).json({ message: "Payment made successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}