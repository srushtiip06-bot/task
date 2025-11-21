const rentedInventoryService = require("../service/rentedInventoryService");

exports.addVendor = async (req, res) => {
    const { vendorID, updates } = req.body;
    try {
        await rentedInventoryService.addVendor(vendorID, updates);
        res.status(200).json({ message: "Vendor added successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.getAllVendors = async (req, res) => {
    try {
        const allVendors = await rentedInventoryService.getAllVendors();
        res.status(200).json(allVendors);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.getVendorEqs = async (req, res) => {
    const { vendorID } = req.body;
    try {
        const vendorEqs = await rentedInventoryService.getVendorEqs(vendorID);
        res.status(200).json(vendorEqs);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.updateEqTransaction = async (req, res) => {
    const { vendorID, Tx_ID, updates } = req.body;
    
    try {
        await rentedInventoryService.updateEqTransaction(vendorID, Tx_ID, updates);
        res.status(200).json({ message: "Equipment transaction updated successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.addRentalInvToSite = async (req, res) => {
    const { site, Tx_ID, updates, type } = req.body;
    try {
        await rentedInventoryService.addRentalInvToSite(site, Tx_ID, updates, type);
        res.status(200).json({ message: "Rental inventory added to site successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.addNewTransaction = async (req, res) => {
    const { vendorID, Tx_ID, updates } = req.body;
    try {
        await rentedInventoryService.addNewTransaction(vendorID, Tx_ID, updates);
        res.status(200).json({ message: "New transaction added successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.getSiteEqs = async (req, res) => {
    const { site } = req.body;
    try {
        const siteEqs = await rentedInventoryService.getSiteEqs(site);
        res.status(200).json(siteEqs);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.deleteTxFromSite = async (req, res) => {
    const { siteID, Tx_ID } = req.body;
    try {
        await rentedInventoryService.deleteTxFromSite(siteID, Tx_ID);
        res.status(200).json({ message: "Transaction deleted from site successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.getActiveRentals = async (req, res) => {
    try {
        const activeRentals = await rentedInventoryService.getActiveRentals();
        res.status(200).json(activeRentals);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}