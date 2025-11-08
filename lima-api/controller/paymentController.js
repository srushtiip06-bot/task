const paymentService = require("../service/paymentService");

exports.addNewPayment = async (req, res) => {
    const { labourId, updates } = req.body;
    try {
        await paymentService.addNewPayment(labourId, updates);
        res.status(200).json({ message: "New payment added successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.getPayments = async (req, res) => {
    const { labourId } = req.body;
    try {
        const payments = await paymentService.getPayments(labourId);
        res.status(200).json(payments);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}