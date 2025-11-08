const managerService = require("../service/managerService");

exports.getAllManagers = async (req, res) => {
    try {
        const allManagers = await managerService.getAllManagers();
        res.status(200).json(allManagers);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.getManagerSites = async (req, res) => {
    const { managerID } = req.body;
    try {
        const managerSites = await managerService.getManagerSites(managerID);
        if (!managerSites) {
            return res.status(404).json({ error: "No sites assigned" });
        }
        res.status(200).json(managerSites);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.updateManagerSites = async (req, res) => {
    const { managerID, updates } = req.body;
    try {
        await managerService.updateManagerSites(managerID, updates);
        res.status(200).json({ message: "Manager sites updated successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.removeManagerSites = async (req, res) => {
    const { managerID, siteToRemove } = req.body;
    try {
        await managerService.removeManagerSites(managerID, siteToRemove);
        res.status(200).json({ message: "Site removed successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.addManager = async (req, res) => {
    const { managerID, updates } = req.body;
    try {
        await managerService.addManager(managerID, updates);
        res.status(200).json({ message: "Manager added successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}